import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../../redux/auth/authSlice";
import { addProductToCart, getProductsToCart } from "../../api/cartApi";
import { setCart } from "../../redux/cart/cartSlice";
import type { RootState } from "../../redux/store/store";

function GoogleCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const guestCartItems = useSelector((state: RootState) => state.cart.items);

  useEffect(() => {
    const id = searchParams.get("id");
    const username = searchParams.get("username");
    const avatar = searchParams.get("avatar");
    const points = searchParams.get("points");
    const email = searchParams.get("email");
    const error = searchParams.get("error");

    if (error || !id || !username || !email) {
      navigate("/login?error=google_failed", { replace: true });
      return;
    }

    const handleLogin = async () => {
      dispatch(
        login({
          userId: Number(id),
          username: username!,
          avatar: avatar ?? "",
          points: Number(points ?? 0),
          email: email!,
        }),
      );

      if (guestCartItems.length > 0) {
        await Promise.all(
          guestCartItems.map((item) =>
            addProductToCart(item.variantId, item.quantity),
          ),
        );
      }

      const resCart = await getProductsToCart();
      dispatch(setCart(resCart.data));

      navigate("/", { replace: true });
    };

    handleLogin();
  }, []);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-gray-500">Đang đăng nhập bằng Google...</p>
      </div>
    </div>
  );
}

export default GoogleCallbackPage;
