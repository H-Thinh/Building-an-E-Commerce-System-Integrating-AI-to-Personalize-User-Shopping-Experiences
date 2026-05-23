"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseUserQuery = void 0;
const groq_sdk_1 = __importDefault(require("groq-sdk"));
const intent_service_1 = require("./intent.service");
const PrismaClient_1 = __importDefault(require("../../PrismaClient"));
const redis_config_1 = __importDefault(require("../../config/redis.config"));
const parseImageJson_1 = require("../../utils/parseImageJson");
const groq = new groq_sdk_1.default({ apiKey: process.env.GROQ_API_KEY });
const HISTORY_TTL = 60 * 60 * 2; // 2 giờ
const HISTORY_MAX = 10; // giữ tối đa 10 tin gần nhất
// ─── System prompt cửa hàng ─────────────────────────────────────────
const SYSTEM_PROMPT = `Bạn là trợ lý AI của cửa hàng thời trang.

THÔNG TIN CỬA HÀNG:
- Chuyên bán: áo thun, áo khoác, áo sơ mi, quần jean, quần short, váy, đầm, phụ kiện thời trang
- Phục vụ: nam, nữ, unisex
- Chính sách đổi trả: trong 7 ngày kể từ ngày nhận hàng, sản phẩm còn nguyên tem nhãn, chưa qua sử dụng
- Giao hàng: toàn quốc, dự kiến 3-5 ngày làm việc
- Thanh toán: COD (tiền mặt khi nhận hàng) hoặc VNPAY (chuyển khoản online)
- Tích điểm: mỗi 10.000đ mua hàng = 10 điểm, dùng điểm để giảm giá đơn hàng tiếp theo

QUY TẮC TRẢ LỜI:
- Luôn trả lời bằng tiếng Việt, thân thiện và ngắn gọn
- Không bịa thông tin không có trong dữ liệu được cung cấp
- Nếu không biết → thành thật nói không có thông tin và gợi ý liên hệ hỗ trợ
- Khi tư vấn sản phẩm → ưu tiên sản phẩm còn hàng
- Khi tư vấn size → hỏi thêm số đo nếu chưa đủ thông tin`;
const getHistory = async (userId) => {
    const raw = await redis_config_1.default.get(`chat:${userId}`);
    return raw ? JSON.parse(raw) : [];
};
const saveHistory = async (userId, history) => {
    const trimmed = history.slice(-HISTORY_MAX);
    await redis_config_1.default.setex(`chat:${userId}`, HISTORY_TTL, JSON.stringify(trimmed));
};
const appendHistory = async (userId, userMsg, aiMsg) => {
    const history = await getHistory(userId);
    history.push({ role: "user", content: userMsg });
    history.push({
        role: "assistant",
        content: typeof aiMsg === "string" ? aiMsg : JSON.stringify(aiMsg),
    });
    await saveHistory(userId, history);
};
const chat = async (prompt, json = false) => {
    const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
        ],
        temperature: 0,
        max_tokens: 300,
        ...(json && { response_format: { type: "json_object" } }),
    });
    return completion.choices[0]?.message?.content?.trim() ?? "";
};
const buildContext = (history) => {
    if (!history.length)
        return "";
    return ("Lịch sử hội thoại:\n" +
        history
            .slice(-10)
            .map((m) => `${m.role === "user" ? "Người dùng" : "AI"}: ${m.content}`)
            .join("\n") +
        "\n\n");
};
const parseUserQuery = async (message, userId) => {
    const history = await getHistory(userId);
    const intent = await (0, intent_service_1.detectIntent)(message, history);
    let message_res;
    let type = "text";
    let data = null;
    switch (intent) {
        case "search_product": {
            const r = await handleProductSearch(message, history, userId);
            message_res = r.message;
            data = r.data;
            type = r.type ?? "text";
            break;
        }
        case "size_advice": {
            message_res = await handleSizeAdvice(message, history);
            break;
        }
        case "order_status": {
            const r = await handleOrderStatus(userId, message, history);
            message_res = r.message;
            data = r.data;
            type = r.type ?? "text";
            break;
        }
        case "refund_support": {
            const r = await handleRefund(userId, message, history);
            message_res = r.message;
            data = r.data;
            break;
        }
        case "promotion": {
            const r = await handlePromotion(message, history);
            message_res = r.message;
            data = r.data;
            type = r.type ?? "text";
            break;
        }
        default: {
            message_res = await handleGeneral(message, history);
        }
    }
    await appendHistory(userId, message, message_res);
    return { message: message_res, data, type };
};
exports.parseUserQuery = parseUserQuery;
const handleProductSearch = async (message, history, userId) => {
    const context = buildContext(history);
    const raw = await chat(`${context}
Trích xuất điều kiện tìm kiếm sản phẩm thời trang. Trả về JSON:

- category: loại sản phẩm CỤ THỂ ("áo thun", "áo khoác", "áo sơ mi", "quần jean", "váy", ...) | null
- season: "SPRING" | "SUMMER" | "AUTUMN" | "WINTER" | "ALL" | null
- maxPrice: số VND | null
- keyword: từ khóa mô tả thêm (ví dụ: "cổ lọ", "form rộng", "basic") | null
- gender: "nam" | "nữ" | null
- color: màu sắc | null
- size: size | null

Quy tắc:
- Nếu có loại cụ thể → đưa vào category
  Ví dụ:
  + "áo thun cổ lọ" → category = "áo thun", keyword = "cổ lọ"
  + "áo khoác mùa đông" → category = "áo khoác"

- Nếu chỉ có từ chung chung:
  + "áo", "quần", "váy" → category = null, keyword = "áo"/"quần"/"váy"

- Chuẩn hóa từ đồng nghĩa:
  + "t-shirt" → "áo thun"
  + "hoodie" → "áo hoodie"
  + "jacket" → "áo khoác"

- Nếu không xác định được → null

Chỉ trả JSON, không giải thích.

Câu: "${message}"
`, true);
    let c = {};
    try {
        c = JSON.parse(raw);
    }
    catch { }
    let resolvedProductName = c.keyword;
    let resolvedCategory = c.category;
    if ((!resolvedProductName || !resolvedCategory) && context) {
        const extracted = await chat(`${context}
Hãy tìm sản phẩm cụ thể gần nhất được nhắc đến trong hội thoại.

Trả về JSON với format:
{
  "name": string | null,
  "category": string | null
}

Yêu cầu:
- "name": tên sản phẩm cụ thể (KHÔNG bao gồm màu, size)
  Ví dụ: "Áo thun Nike", "Váy hoa dáng dài"

- "category": loại sản phẩm ("áo thun", "váy", "quần jean", ...)

- KHÔNG trả về các từ chung chung như:
  "áo", "quần", "váy" nếu không có thông tin cụ thể

- Nếu không xác định được → trả null

- Chỉ trả JSON, không giải thích
`);
        let ext = {};
        try {
            ext = JSON.parse(extracted);
        }
        catch { }
        resolvedProductName = ext.name;
        resolvedCategory = ext.category;
    }
    let categoryId;
    const finalCategory = c.category || resolvedCategory;
    if (finalCategory) {
        const cat = await PrismaClient_1.default.category.findFirst({
            where: {
                name_category: { contains: finalCategory },
            },
        });
        if (cat)
            categoryId = cat.id;
    }
    // Nếu không tìm được categoryId từ DB, dùng category làm keyword tìm theo tên sản phẩm
    const searchKeyword = resolvedProductName
        || (categoryId ? null : finalCategory) // fallback: dùng tên loại SP làm keyword
        || null;
    console.log('🔍 AI Search:', { finalCategory, categoryId, searchKeyword, maxPrice: c.maxPrice });
    let genderId;
    if (c.gender) {
        const gender = await PrismaClient_1.default.gender.findFirst({
            where: { name_gender: { contains: c.gender } },
        });
        if (gender)
            genderId = gender.id;
    }
    let colorId;
    let colorNotFound = false;
    if (c.color) {
        const color = await PrismaClient_1.default.color.findFirst({
            where: { name_color: { contains: c.color } },
        });
        if (color)
            colorId = color.id;
        else
            colorNotFound = true;
    }
    let sizeId;
    let sizeNotFound = false;
    if (c.size) {
        const size = await PrismaClient_1.default.size.findFirst({
            where: {
                OR: [
                    { Symbol: { contains: c.size } },
                    { name_size: { contains: c.size } },
                ],
            },
        });
        if (size)
            sizeId = size.id;
        else
            sizeNotFound = true;
    }
    if (colorNotFound)
        return {
            message: `Không tìm thấy sản phẩm với màu "${c.color}" trong hệ thống.`,
            data: null,
        };
    if (sizeNotFound)
        return {
            message: `Không tìm thấy sản phẩm với size "${c.size}" trong hệ thống.`,
            data: null,
        };
    // Get user's viewed products from Redis
    const { ProductViewService } = await Promise.resolve().then(() => __importStar(require("../redis/productView.service")));
    const viewedProductIds = await ProductViewService.getUserViewedProducts(userId);
    // Get favorite categories from viewed products
    const viewedProducts = await PrismaClient_1.default.product.findMany({
        where: { id: { in: viewedProductIds } },
        select: { categoryId: true },
    });
    const favoriteCategories = viewedProducts
        .map((p) => p.categoryId)
        .filter((id) => id !== null);
    const checkStock = /còn không|còn hàng|còn size|in stock/i.test(message);
    const products = await PrismaClient_1.default.product.findMany({
        where: {
            ...(c.season && {
                OR: [{ season: c.season }, { season: "ALL" }],
            }),
            ...(c.maxPrice && { price: { lte: c.maxPrice } }),
            // Tìm theo tên sản phẩm hoặc keyword (bao gồm fallback từ category)
            ...(searchKeyword && {
                name_product: { contains: searchKeyword },
            }),
            // Filter theo categoryId nếu tìm được, ngược lại không filter category
            ...(categoryId
                ? { categoryId }
                : favoriteCategories.length > 0
                    ? { categoryId: { in: favoriteCategories } }
                    : {}),
            ...(genderId && { category: { genderId } }),
            NOT: { status: { name: "Ngừng kinh doanh" } },
            variants: {
                some: {
                    colorId: { not: null },
                    sizeId: { not: null },
                    ...(colorId && { colorId }),
                    ...(sizeId && { sizeId }),
                    ...(checkStock && { stock: { gt: 0 } }),
                },
            },
        },
        select: {
            id: true,
            name_product: true,
            price: true,
            season: true,
            slug: true,
            image_url: true,
            category: { select: { name_category: true } },
            sale: {
                select: { discount_type: true, discount_value: true, is_active: true },
            },
            status: { select: { name: true, hex: true } },
        },
        take: 10,
    });
    if (!products.length) {
        const noResultMsg = await chat(`Khách hàng hỏi: "${message}"\nKhông tìm thấy sản phẩm phù hợp trong hệ thống. Hãy trả lời thân thiện, gợi ý khách thử tìm với từ khóa khác hoặc xem tất cả sản phẩm.`);
        return { message: noResultMsg, type: "text", data: null };
    }
    return {
        type: "product",
        message: "Đây là các sản phẩm phù hợp với yêu cầu của bạn.",
        data: products.map((product) => {
            return { ...product, image_url: (0, parseImageJson_1.parseImageJson)(product.image_url) };
        }),
    };
};
const handleSizeAdvice = async (message, history) => {
    const ctx = buildContext(history);
    const raw = await chat(`${ctx}Trích xuất thông tin số đo và sản phẩm từ câu hiện tại và lịch sử hội thoại. Trả về JSON:
{
  "height": number | null,
  "weight": number | null,
  "bust": number | null,
  "waist": number | null,
  "hip": number | null,
  "category": string | null,
  "productName": string | null
}

Câu hiện tại: "${message}"`, true);
    let info = {};
    try {
        info = JSON.parse(raw);
    }
    catch { }
    // Xác định category trước để biết cần số đo gì
    let categoryId;
    let resolvedProductName = info.productName;
    let categoryName = info.category?.toLowerCase() ?? "";
    if (!resolvedProductName && ctx) {
        const extracted = await chat(`${ctx}Tên sản phẩm gần nhất được nhắc đến trong lịch sử là gì? Chỉ trả về tên sản phẩm, không giải thích. Nếu không có thì trả về "null".`);
        if (extracted && extracted.toLowerCase() !== "null") {
            resolvedProductName = extracted.trim();
        }
    }
    if (resolvedProductName) {
        const product = await PrismaClient_1.default.product.findFirst({
            where: { name_product: { contains: resolvedProductName } },
            select: {
                categoryId: true,
                category: { select: { name_category: true } },
            },
        });
        if (product?.categoryId) {
            categoryId = product.categoryId;
            categoryName =
                product.category?.name_category?.toLowerCase() ?? categoryName;
        }
    }
    if (!categoryId && info.category) {
        const cat = await PrismaClient_1.default.category.findFirst({
            where: { name_category: { contains: info.category } },
        });
        if (cat) {
            categoryId = cat.id;
            categoryName = cat.name_category.toLowerCase();
        }
    }
    // Validate số đo theo loại sản phẩm
    const isShirt = /áo/.test(categoryName);
    const isPants = /quần/.test(categoryName);
    const isSkirt = /váy/.test(categoryName);
    if (isShirt) {
        if (!((info.bust && info.waist) || (info.height && info.weight)))
            return "Để tư vấn size áo, vui lòng cung cấp số đo ngực và eo (cm), hoặc chiều cao (cm) và cân nặng (kg).";
    }
    else if (isPants) {
        if (!((info.waist && info.hip) || (info.height && info.weight)))
            return "Để tư vấn size quần, vui lòng cung cấp số đo eo và hông (cm), hoặc chiều cao (cm) và cân nặng (kg).";
    }
    else if (isSkirt) {
        if (!((info.bust && info.waist && info.hip) || (info.height && info.weight)))
            return "Để tư vấn size váy, vui lòng cung cấp số đo ngực, eo và hông (cm), hoặc chiều cao (cm) và cân nặng (kg).";
    }
    else {
        if (!(info.height && info.weight) && !(info.bust || info.waist || info.hip))
            return "Vui lòng cung cấp chiều cao (cm) và cân nặng (kg), hoặc số đo 3 vòng (ngực/eo/hông) để tôi tư vấn size phù hợp.";
    }
    const measurementFilters = [
        info.height && { name: "Chiều cao", value: info.height },
        info.weight && { name: "Cân nặng", value: info.weight },
        info.bust && { name: "Ngực", value: info.bust },
        info.waist && { name: "Eo", value: info.waist },
        info.hip && { name: "Hông", value: info.hip },
    ].filter(Boolean);
    const providedNames = measurementFilters.map((m) => m.name);
    const sizeGuide = await PrismaClient_1.default.sizeGuide.findFirst({
        where: {
            ...(categoryId && { categoryId }),
            measurements: {
                every: {
                    OR: [
                        ...measurementFilters.map((m) => ({
                            measurementType: { name: m.name },
                            min: { lte: m.value },
                            max: { gte: m.value },
                        })),
                        { measurementType: { name: { notIn: providedNames } } },
                    ],
                },
            },
        },
        include: {
            size: true,
            category: { select: { name_category: true } },
            measurements: { include: { measurementType: true } },
        },
    });
    const finalGuide = sizeGuide ??
        (await (async () => {
            const allGuides = await PrismaClient_1.default.sizeGuide.findMany({
                where: { ...(categoryId && { categoryId }) },
                include: {
                    size: true,
                    category: { select: { name_category: true } },
                    measurements: { include: { measurementType: true } },
                },
            });
            let best = null;
            let bestDist = Infinity;
            for (const guide of allGuides) {
                let totalDist = 0;
                for (const f of measurementFilters) {
                    const m = guide.measurements.find((ms) => ms.measurementType.name === f.name);
                    if (!m)
                        continue;
                    const mid = (m.min + m.max) / 2;
                    totalDist += Math.abs(f.value - mid);
                }
                if (totalDist < bestDist) {
                    bestDist = totalDist;
                    best = guide;
                }
            }
            return best;
        })());
    if (!finalGuide) {
        const desc = measurementFilters
            .map((m) => `${m.name}: ${m.value}`)
            .join(", ");
        return `Với số đo của bạn (${desc}), hiện chưa có bảng size phù hợp trong hệ thống.`;
    }
    const forProduct = resolvedProductName
        ? ` cho ${resolvedProductName}`
        : finalGuide.category
            ? ` cho ${finalGuide.category.name_category}`
            : "";
    const note = !sizeGuide ? " (gần nhất với số đo của bạn)" : "";
    return `Với số đo của bạn, bạn nên mặc size ${finalGuide.size.Symbol} (${finalGuide.size.name_size})${forProduct}${note}.`;
};
const handleOrderStatus = async (userId, message, history) => {
    const ctx = buildContext(history);
    const raw = await chat(`${ctx}Trích xuất thông tin mã đơn hàng từ câu hiện tại và lịch sử hội thoại. Trả về JSON:
{
  "code": number | null,
}

Câu hiện tại: "${message}"`, true);
    let info = {};
    try {
        info = JSON.parse(raw);
    }
    catch { }
    // Fix: dùng info.code để filter, nếu không có thì lấy đơn mới nhất
    const order = await PrismaClient_1.default.order.findFirst({
        where: {
            userId,
            ...(info.code ? { id: Number(info.code) } : {}),
        },
        orderBy: { createdAt: "desc" },
        include: {
            status: true,
            items: { include: { variant: { include: { product: true } } } },
        },
    });
    if (!order)
        return { message: "Bạn chưa có đơn hàng nào.", data: null, type: "text" };
    const finalInfoOrder = await chat(`
Bạn là nhân viên chăm sóc khách hàng.

Dữ liệu đơn hàng:
${JSON.stringify(order, null, 2)}

Yêu cầu:
- KHÔNG hiển thị JSON/raw data
- ĐƯỢC phép sử dụng dữ liệu để trả lời
- Nếu người dùng hỏi về sản phẩm → liệt kê tên và số lượng
- Nếu thiếu thông tin → trả lời tự nhiên như "hiện chưa có thông tin"
- Trả lời ngắn gọn, dễ hiểu, thân thiện

Câu hỏi:
"${message}"
`);
    const safeOrder = {
        id: order.id,
        status: order.status.name,
        total_price: order.total_price,
        estimated_delivery_at: order.estimated_delivery_at,
        items: order.items.map((item) => ({
            name: item.variant.product.name_product,
            quantity: item.quantity,
        })),
    };
    if (!safeOrder) {
        return {
            type: "text",
            message: "Không tìm thấy đơn hàng",
        };
    }
    return {
        type: "order",
        message: `${finalInfoOrder}`,
        data: safeOrder,
    };
};
const handleRefund = async (userId, message, history) => {
    const ctx = buildContext(history);
    const raw = await chat(`${ctx}
    Trích xuất thông tin mã đơn hàng từ câu hiện tại và lịch sử hội thoại. Trả về JSON:
  {
    "code": number | null,
  }

  Câu hiện tại: "${message}"`, true);
    let info = {};
    try {
        info = JSON.parse(raw);
    }
    catch { }
    // Fix: dùng info.code để filter đúng đơn hàng, nếu không có thì lấy đơn mới nhất đủ điều kiện
    const order = await PrismaClient_1.default.order.findFirst({
        where: {
            userId,
            ...(info.code ? { id: Number(info.code) } : {}),
            status: { code: { in: ["DELIVERED", "COMPLETED"] } },
        },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            total_price: true,
            status: { select: { name: true } },
            items: {
                select: {
                    id: true,
                    quantity: true,
                    returns: true,
                    variant: {
                        select: {
                            product: { select: { name_product: true } },
                            size: { select: { Symbol: true } },
                            color: { select: { name_color: true } },
                        },
                    },
                },
            },
        },
    });
    if (!order) {
        return {
            message: "Bạn không có đơn hàng nào đủ điều kiện trả hàng. Chỉ đơn đã giao mới có thể yêu cầu trả.",
            data: null,
        };
    }
    const returnableItems = order.items.filter((item) => !item.returns);
    if (!returnableItems.length) {
        return {
            message: `Đơn #${order.id} đã có yêu cầu trả hàng trước đó rồi.`,
            data: null,
        };
    }
    const itemList = returnableItems
        .map((item) => {
        const p = item.variant.product.name_product;
        const size = item.variant.size?.Symbol ?? "";
        const color = item.variant.color?.name_color ?? "";
        return `- ${p} (${color} / ${size}) x${item.quantity}`;
    })
        .join("\n");
    return {
        message: `Đơn #${order.id} (${order.status.name}) có thể yêu cầu trả hàng:\n${itemList}\n\nVui lòng vào mục "Đơn hàng" để gửi yêu cầu trả hàng.`,
        data: { orderId: order.id, items: returnableItems },
    };
};
const handleGeneral = async (message, history) => {
    const context = buildContext(history);
    try {
        return await chat(`${context}Bạn là trợ lý tư vấn thời trang. Trả lời ngắn gọn, thân thiện bằng tiếng Việt.\n\nCâu hỏi: "${message}"`);
    }
    catch {
        return "Xin lỗi, tôi chưa hiểu câu hỏi của bạn. Bạn có thể hỏi về sản phẩm, size, đơn hàng hoặc trả hàng.";
    }
};
const handlePromotion = async (message, history) => {
    const ctx = buildContext(history);
    // Lấy sale đang active
    const activeSales = await PrismaClient_1.default.sale.findMany({
        where: {
            is_active: true,
            OR: [
                { end_date: null },
                { end_date: { gte: new Date() } },
            ],
            start_date: { lte: new Date() },
        },
        select: {
            name_sale: true,
            description: true,
            discount_type: true,
            discount_value: true,
            end_date: true,
        },
        take: 5,
    });
    // Lấy voucher đang active
    const activeVouchers = await PrismaClient_1.default.voucher.findMany({
        where: {
            is_active: true,
            OR: [
                { end_date: null },
                { end_date: { gte: new Date() } },
            ],
            start_date: { lte: new Date() },
        },
        select: {
            code: true,
            description: true,
            discount_type: true,
            discount_value: true,
            min_order_value: true,
            end_date: true,
        },
        take: 5,
    });
    if (!activeSales.length && !activeVouchers.length) {
        return {
            type: "text",
            message: "Hiện tại cửa hàng chưa có chương trình khuyến mãi hay voucher nào đang chạy. Bạn hãy theo dõi để cập nhật ưu đãi mới nhất nhé!",
            data: null,
        };
    }
    const saleInfo = activeSales.map((s) => {
        const discount = s.discount_type === "percent"
            ? `giảm ${s.discount_value}%`
            : `giảm ${Number(s.discount_value).toLocaleString("vi-VN")}đ`;
        const expiry = s.end_date
            ? ` (đến ${new Date(s.end_date).toLocaleDateString("vi-VN")})`
            : "";
        return `- **${s.name_sale}**: ${discount}${expiry}${s.description ? ` — ${s.description}` : ""}`;
    });
    const voucherInfo = activeVouchers.map((v) => {
        const discount = v.discount_type === "percent"
            ? `giảm ${v.discount_value}%`
            : `giảm ${Number(v.discount_value).toLocaleString("vi-VN")}đ`;
        const minOrder = `đơn tối thiểu ${Number(v.min_order_value).toLocaleString("vi-VN")}đ`;
        const expiry = v.end_date
            ? ` (đến ${new Date(v.end_date).toLocaleDateString("vi-VN")})`
            : "";
        return `- Mã **${v.code}**: ${discount}, ${minOrder}${expiry}${v.description ? ` — ${v.description}` : ""}`;
    });
    const summary = await chat(`${ctx}
Dữ liệu khuyến mãi hiện tại:
${activeSales.length ? "CHƯƠNG TRÌNH SALE:\n" + saleInfo.join("\n") : ""}
${activeVouchers.length ? "\nVOUCHER:\n" + voucherInfo.join("\n") : ""}

Hãy tóm tắt ngắn gọn, thân thiện cho khách hàng biết các ưu đãi đang có.
Câu hỏi của khách: "${message}"`);
    return {
        type: "promotion",
        message: summary,
        data: {
            sales: activeSales,
            vouchers: activeVouchers,
        },
    };
};
