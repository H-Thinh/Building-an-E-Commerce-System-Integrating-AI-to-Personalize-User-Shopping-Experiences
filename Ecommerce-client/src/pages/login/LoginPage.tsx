import { useLocation, useNavigate } from "react-router-dom";

import { MdOutlineVisibility } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { login } from "../../redux/auth/authSlice";
import { loginUser } from "../../api/userApi";
import { addProductToCart, getProductsToCart } from "../../api/cartApi";
import { setCart } from "../../redux/cart/cartSlice";
import type { RootState } from "../../redux/store/store";
import { useToast } from "../../hook/useToast";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const dispatch = useDispatch();
  const guestCartItems = useSelector((state: RootState) => state.cart.items);

  const { showToast } = useToast();

  const [isShowPass, setIsShowPass] = useState<boolean>(false);

  const [input, setInput] = useState<{ email: string; password: string }>({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof input, string>>
  >({});

  function handleChangeInput(e: React.ChangeEvent<HTMLInputElement>) {
    setInput((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  const handleSubmitLogin = async (e: React.ChangeEvent<HTMLFormElement>) => {
    try {
      e.preventDefault();
      const newErrors: Partial<typeof errors> = {};

      if (!input.email) {
        newErrors.email = "Vui lòng nhập email của bạn";
      }

      if (!input.password) {
        newErrors.password = "Vui lòng nhập password của bạn";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const data = {
        email: input.email,
        password: input.password,
      };

      const resLogin = await loginUser(data);

      showToast(resLogin.message, resLogin.type);

      dispatch(login(resLogin.data));

      if (guestCartItems.length > 0) {
        await Promise.all(
          guestCartItems.map((item) =>
            addProductToCart(item.variantId, item.quantity),
          ),
        );
      }

      const resCart = await getProductsToCart();
      dispatch(setCart(resCart.data));
      
      const redirectTo =
        typeof location.state === "object" &&
        location.state !== null &&
        "redirectTo" in location.state &&
        typeof (location.state as { redirectTo?: string }).redirectTo ===
          "string"
          ? (location.state as { redirectTo: string }).redirectTo
          : "/";

      navigate(redirectTo, { replace: true });
    } catch (error) {
      showToast("Đăng nhập thất bại", "error");
    }
  };

  return (
    <div className="flex w-full items-center justify-center bg-background-light dark:bg-background-dark py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-[#0d1c11] dark:text-white tracking-tight text-3xl font-bold leading-tight font-display">
            Chào mừng trở lại!
          </h1>
          <p className="mt-2 text-base text-gray-600 dark:text-gray-300 font-display">
            Vui lòng đăng nhập.
          </p>
        </div>
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button className="flex-1 py-3 px-4 text-center font-medium text-lg border-b-2 border-primary text-primary dark:text-primary font-display">
            Đăng nhập
          </button>
        </div>
        <form
          className="mt-8 space-y-6"
          method="POST"
          onSubmit={handleSubmitLogin}
        >
          <div className="space-y-4 rounded-md">
            <div className="flex flex-col">
              <input
                autoComplete="email"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] text-base font-normal leading-normal font-display"
                id="email-address"
                name="email"
                placeholder="Email của bạn"
                required
                type="email"
                value={input.email}
                onChange={handleChangeInput}
              />
              <p className="text-red-500 font-medium">{errors.email}</p>
            </div>
            <div className="flex flex-col">
              <div className="relative flex w-full flex-1 items-stretch">
                <input
                  autoComplete="current-password"
                  className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-l-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] border-r-0 text-base font-normal leading-normal font-display"
                  id="password"
                  name="password"
                  placeholder="Mật khẩu"
                  required
                  type={isShowPass ? "text" : "password"}
                  value={input.password}
                  onChange={handleChangeInput}
                />
                <button
                  className="text-gray-500 dark:text-gray-400 flex items-center justify-center px-4 rounded-r-lg border border-l-0 border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark"
                  type="button"
                  onClick={() => {
                    setIsShowPass((prev) => !prev);
                  }}
                >
                  <MdOutlineVisibility className="text-2xl" />
                </button>
              </div>
              <p className="text-red-500 font-medium">{errors.password}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary/50 bg-background-light dark:bg-background-dark dark:border-gray-600"
                id="remember-me"
                name="remember-me"
                type="checkbox"
              />
              <label
                className="ml-2 block text-sm text-gray-900 dark:text-gray-200 font-display"
                htmlFor="remember-me"
              >
                Ghi nhớ đăng nhập
              </label>
            </div>
            <div className="text-sm">
              <a
                className="font-medium text-primary/80 hover:text-primary font-display"
                href="#"
              >
                Quên mật khẩu?
              </a>
            </div>
          </div>
          <div>
            <button
              className="group relative flex w-full justify-center rounded-lg border border-transparent bg-primary py-4 px-4 text-base font-bold text-black hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-background-dark font-display transition-colors"
              type="submit"
            >
              Đăng nhập
            </button>
          </div>
        </form>
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-background-light dark:bg-background-dark px-2 text-gray-500 dark:text-gray-400 font-display">
              Hoặc tiếp tục với
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => {
              window.location.href = `${import.meta.env.VITE_API_URL || "http://localhost:3002"}/api/auths/google`;
            }}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark py-3 px-4 text-center text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-background-dark focus:ring-gray-500 font-display"
          >
            <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 48 48">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
              <path fill="none" d="M0 0h48v48H0z" />
            </svg>
            Google
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
