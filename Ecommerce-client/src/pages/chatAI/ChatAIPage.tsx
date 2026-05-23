import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { FaRegImage } from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import { MdAutoAwesome, MdSentimentSatisfiedAlt } from "react-icons/md";
import { aiSearch } from "../../api/aiApi";
import { formatMoneyString } from "../../utils/formatPrice";
import type { ProductType } from "../../type/ProductType";
import type { OrderType } from "../../type/OrderType";

const AI_GREETINGS = [
  "Xin chào! 👋 Tôi là trợ lý AI của shop. Tôi có thể giúp bạn tìm kiếm sản phẩm, kiểm tra đơn hàng hoặc tư vấn mua sắm. Bạn cần giúp gì không?",
  "Chào bạn! 😊 Rất vui được hỗ trợ bạn hôm nay. Bạn muốn tìm sản phẩm gì hay cần tư vấn về đơn hàng?",
  "Hi! 🌟 Tôi ở đây để giúp bạn mua sắm dễ dàng hơn. Hãy cho tôi biết bạn đang tìm kiếm gì nhé!",
  "Chào mừng bạn! ✨ Tôi có thể giúp bạn tìm sản phẩm phù hợp, kiểm tra giá cả, hoặc theo dõi đơn hàng. Bạn cần gì?",
  "Xin chào! 🎉 Tôi là AI assistant của shop. Bạn muốn xem sản phẩm mới, tìm kiếm theo danh mục, hay cần tư vấn gì không?",
  "Hello! 💬 Tôi sẵn sàng hỗ trợ bạn. Bạn có thể hỏi tôi về sản phẩm, giá cả, khuyến mãi hoặc đơn hàng của bạn!",
  "Chào bạn! 🛍️ Hôm nay bạn muốn mua gì? Tôi có thể giúp bạn tìm sản phẩm tốt nhất với giá hợp lý!",
  "Hi there! 👔 Tôi có thể giúp bạn khám phá bộ sưu tập mới nhất hoặc tìm món đồ yêu thích. Bạn cần gì?",
];

// Hàm lấy lời chào ngẫu nhiên
const getRandomGreeting = () => {
  const randomIndex = Math.floor(Math.random() * AI_GREETINGS.length);
  return AI_GREETINGS[randomIndex];
};

function ChatAIPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [inputChatAI, setInputChatAI] = useState<{ message: string }>({
    message: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof inputChatAI, string>>
  >({});

  const [isTyping, setIsTyping] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  type ChatMessage =
    | {
        role: "user";
        message: string;
      }
    | {
        role: "assistant";
        message: string;
        type?: "product";
        data?: ProductType[];
      }
    | {
        role: "assistant";
        message: string;
        type?: "order";
        data?: OrderType[];
      }
    | {
        role: "assistant";
        type: "text";
        message: string;
      };

  const [contentChatAI, setContetChatAI] = useState<ChatMessage[]>([]);

  useEffect(() => {
    const context = searchParams.get("context");
    const orderId = searchParams.get("orderId");

    if (context === "order" && orderId) {
      const orderGreeting = `Xin chào! 👋 Tôi thấy bạn cần hỗ trợ về đơn hàng #${orderId}. Tôi sẵn sàng giúp bạn giải quyết vấn đề. Hãy cho tôi biết bạn cần hỗ trợ gì nhé!`;

      setContetChatAI([
        {
          role: "assistant",
          message: orderGreeting,
          type: "text",
        },
      ]);
    } else {
      const greeting = getRandomGreeting();
      setContetChatAI([
        {
          role: "assistant",
          message: greeting,
          type: "text",
        },
      ]);

      setInputChatAI({ message: "" });
    }

    setErrors({});
  }, [searchParams]); // Re-run khi URL params thay đổi

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [contentChatAI]);

  const handleSubmitChatAI = async () => {
    try {
      const newErrors: Partial<typeof errors> = {};

      if (!inputChatAI.message) {
        newErrors.message = "Vui lòng nhập nội dung";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const userMessage = inputChatAI.message;

      setContetChatAI((prev) => [
        ...(prev || []),
        {
          role: "user",
          message: userMessage,
        },
      ]);

      // Clear input ngay sau khi gửi
      setInputChatAI({ message: "" });
      setErrors({});

      // Hiển thị typing indicator
      setIsTyping(true);

      const resAI = await aiSearch({ message: userMessage });

      setIsTyping(false);

      setContetChatAI((prev) => [
        ...(prev || []),
        {
          role: "assistant",
          message: resAI.message,
          data: resAI.data,
          type: resAI.type,
        },
      ]);
    } catch (error) {
      console.log(error);
      setIsTyping(false);
      // Hiển thị lỗi cho user
      setContetChatAI((prev) => [
        ...(prev || []),
        {
          role: "assistant",
          message: "Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau! 😔",
          type: "text",
        },
      ]);
    }
  };

  // Xử lý Enter để gửi tin nhắn
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmitChatAI();
    }
  };

  return (
    <main className="flex-1 flex flex-col bg-background-light dark:bg-background-dark relative w-full">
      {/* Header với context badge nếu có */}
      {searchParams.get("context") === "order" &&
        searchParams.get("orderId") && (
          <div className="bg-primary/10 border-b border-primary/20 px-6 py-3">
            <div className="max-w-5xl mx-auto flex items-center gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-primary text-white">
                📦 Hỗ trợ đơn hàng #{searchParams.get("orderId")}
              </span>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Tôi sẽ giúp bạn giải quyết vấn đề về đơn hàng này
              </p>
            </div>
          </div>
        )}

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <div className="flex-1 max-h-[500px] overflow-y-auto custom-scrollbar p-6 md:p-10 space-y-8 flex flex-col items-center">
          {contentChatAI.map((content, index) => {
            return content.role === "assistant" ? (
              <div key={index} className="flex gap-3 max-w-4xl w-full">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white flex-shrink-0">
                  <MdAutoAwesome className="text-sm" />
                </div>
                <div className="flex flex-col gap-4 items-start w-full">
                  <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-5 py-3 rounded-2xl shadow-sm text-slate-700 dark:text-slate-200">
                    <p className="text-sm leading-relaxed">{content.message}</p>
                  </div>

                  <div ref={bottomRef} />
                  {content.type === "product" && content.data && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                      {content.data?.map((product) => {
                        // Tính giá sau sale
                        const finalPrice = product.sale
                          ? product.sale.discount_type === "fixed"
                            ? Number(product.price) -
                              Number(product.sale.discount_value)
                            : Number(product.price) -
                              (Number(product.price) *
                                Number(product.sale.discount_value)) /
                                100
                          : Number(product.price);

                        const discountPercent =
                          product.sale &&
                          product.sale.discount_type === "percent"
                            ? product.sale.discount_value
                            : product.sale &&
                                product.sale.discount_type === "fixed"
                              ? Math.round(
                                  (Number(product.sale.discount_value) /
                                    Number(product.price)) *
                                    100,
                                )
                              : 0;

                        return (
                          <div
                            key={product.id}
                            className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group cursor-pointer"
                            onClick={() => navigate(`/detail/${product.slug}`)}
                          >
                            <div className="h-64 overflow-hidden relative">
                              <img
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                src={product.image_url[0]}
                                alt={product.name}
                              />
                              {product.sale && (
                                <div className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold">
                                  -{discountPercent}%
                                </div>
                              )}
                            </div>
                            <div className="p-4">
                              <h4 className="font-bold text-sm truncate text-slate-900 dark:text-white">
                                {product.name}
                              </h4>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-primary font-bold">
                                  {formatMoneyString(finalPrice.toString())}₫
                                </p>
                                {product.sale && (
                                  <p className="text-slate-400 text-xs line-through">
                                    {formatMoneyString(
                                      product.price.toString(),
                                    )}
                                    ₫
                                  </p>
                                )}
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/detail/${product.slug}`);
                                }}
                                className="w-full mt-3 py-2 text-xs font-bold border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                              >
                                Xem chi tiết
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div
                key={index}
                className="flex justify-end gap-3 max-w-4xl w-full"
              >
                <div className="flex flex-col items-end gap-1">
                  <div className="bg-primary text-white px-5 py-3 rounded-2xl rounded-tr-none shadow-lg shadow-primary/20">
                    <p className="text-sm">{content.message}</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
                  <img
                    className="w-full h-full object-cover"
                    data-alt="User avatar small"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDX1XwZvqM3RL3k4xVMbVCfDPgi9aQXbCovFLBWiRT9guaVQXDyj-J5Gf8MubbU4_2KtbVBQTtZEPLvUeb8xvODo7QsbasgOpm2AauBf6PCwwZMoC2HaR8zPi7PlG3rwBkZSp35s_i6vhcfCF-42Y8dvfl4B6_RDIj5HQ7UCNQuB9ZZ9C9HMeUpyJyoNfqOPXpEPIc1qEf9P9Y8cXXvGcUvd4agLhXvZoCkN668QiVw2ZLYVtOEGx-lr7Q0hdxsfZybsH8uB0AfHdY"
                  />
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 max-w-4xl w-full">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white flex-shrink-0">
                <MdAutoAwesome className="text-sm animate-pulse" />
              </div>
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-5 py-3 rounded-2xl shadow-sm">
                <div className="flex gap-1">
                  <div
                    className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="p-6 md:px-10 md:pb-10 bg-gradient-to-t from-background-light dark:from-background-dark via-background-light dark:via-background-dark to-transparent">
        <div className="max-w-5xl mx-auto bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-none p-2 flex items-end gap-2">
          <div className="flex items-center gap-1 pb-1 px-1">
            <button className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
              <FaRegImage size={25} />
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
              <MdSentimentSatisfiedAlt size={25} />
            </button>
          </div>
          <div className="flex-1">
            <textarea
              className="w-full bg-transparent outline-none border-none focus:ring-0 text-sm py-3 px-2 min-h-[44px] max-h-32 overflow-y-auto resize-none custom-scrollbar"
              placeholder="Nhập tin nhắn... (Enter để gửi, Shift+Enter để xuống dòng)"
              rows={1}
              value={inputChatAI.message}
              name="message"
              onChange={(e) =>
                setInputChatAI((prev) => ({
                  ...prev,
                  [e.target.name]: e.target.value,
                }))
              }
              onKeyDown={handleKeyPress}
            />
          </div>
          <div className="pb-1 pr-1">
            <button
              onClick={() => handleSubmitChatAI()}
              className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/30 hover:bg-primary/90 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              <IoSend />
            </button>
          </div>
        </div>
        <p className="text-red-500 font-medium text-center text-[15px] mt-4 uppercase tracking-widest">
          {errors.message}
        </p>
      </footer>
    </main>
  );
}

export default ChatAIPage;
