import { useLocation, useNavigate } from "react-router-dom";

import {  useState, type ChangeEvent } from "react";
import { createUser } from "../../api/userApi";
import type { CreateUser } from "../../type/UserType";

function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [inputRegister, setInputRegister] = useState<
    CreateUser & {
      confirmPassword: string;
    }
  >({ confirmPassword: "", email: "", name: "", password: "", phone: "" });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof inputRegister, string>>
  >({});

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setInputRegister((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  const handleSubmitUser = async (e: React.FormEvent<HTMLFormElement>) => {
    try {
      e.preventDefault();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const phoneRegex = /^(0|\+84)(\d{9})$/;

      const passwordRegex = /^.{8,}$/; // ít nhất 8 ký tự

      const newErrors: Partial<typeof errors> = {};
      const { name, email, phone, password, confirmPassword } = inputRegister;

      if (!name) newErrors.name = "Vui lòng nhập tên tài khoản";

      if (!email) {
        newErrors.email = "Vui lòng nhập email";
      } else if (!emailRegex.test(email)) {
        newErrors.email = "Email không hợp lệ";
      }

      if (!phone) {
        newErrors.phone = "Vui lòng nhập số điện thoại";
      } else if (!phoneRegex.test(phone)) {
        newErrors.phone = "Số điện thoại không hợp lệ";
      }

      if (!password) {
        newErrors.password = "Vui lòng nhập mật khẩu";
      } else if (!passwordRegex.test(password)) {
        newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
      }

      if (!confirmPassword) {
        newErrors.confirmPassword = "Vui lòng nhập lại mật khẩu";
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = "Mật khẩu nhập lại không khớp";
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }

      const data: CreateUser = {
        email: inputRegister.email,
        name: inputRegister.name,
        password: inputRegister.password,
        phone: inputRegister.phone,
      };

      const resUser = await createUser(data);
      console.log(resUser);
      navigate("/login", {
        state: location.state,
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex w-full items-center justify-center bg-background-light dark:bg-background-dark py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-[#0d1c11] dark:text-white tracking-tight text-3xl font-bold leading-tight font-display">
            Tạo tài khoản mới
          </h1>
          <p className="mt-2 text-base text-gray-600 dark:text-gray-300 font-display">
            Vui lòng điền thông tin để đăng ký thành viên.
          </p>
        </div>
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            className="flex-1 py-3 px-4 text-center font-medium text-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 font-display"
            onClick={() =>
              navigate("/login", {
                state: location.state,
              })
            }
          >
            Đăng nhập
          </button>
          <button className="flex-1 py-3 px-4 text-center font-medium text-lg border-b-2 border-primary text-primary dark:text-primary font-display">
            Đăng ký
          </button>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmitUser}>
          <div className="space-y-4 rounded-md">
            <div className="flex flex-col">
              <input
                autoComplete="name"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] text-base font-normal leading-normal font-display"
                id="full-name"
                name="name"
                onChange={handleInputChange}
                value={inputRegister.name}
                placeholder="Tên đầy đủ"
                type="text"
              />
              <p className="text-red-500 font-medium">{errors.name}</p>
            </div>
            <div className="flex flex-col">
              <input
                autoComplete="email"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] text-base font-normal leading-normal font-display"
                id="email-address"
                name="email"
                onChange={handleInputChange}
                value={inputRegister.email}
                placeholder="Email của bạn"
                type="email"
              />
              <p className="text-red-500 font-medium">{errors.email}</p>
            </div>
            <div className="flex flex-col">
              <input
                autoComplete="tel"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] text-base font-normal leading-normal font-display"
                id="phone"
                name="phone"
                onChange={handleInputChange}
                value={inputRegister.phone || ""}
                placeholder="Số điện thoại"
                type="tel"
              />
              <p className="text-red-500 font-medium">{errors.phone}</p>
            </div>
            <div className="flex flex-col">
              <input
                autoComplete="new-password"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] text-base font-normal leading-normal font-display"
                id="password"
                name="password"
                onChange={handleInputChange}
                value={inputRegister.password}
                placeholder="Mật khẩu"
                type="password"
              />
              <p className="text-red-500 font-medium">{errors.password}</p>
            </div>
            <div className="flex flex-col">
              <input
                autoComplete="new-password"
                className="form-input flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-[#0d1c11] dark:text-white focus:outline-0 focus:ring-0 border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark focus:border-primary h-14 placeholder:text-gray-400 dark:placeholder:text-gray-500 p-[15px] text-base font-normal leading-normal font-display"
                id="confirm-password"
                name="confirmPassword"
                onChange={handleInputChange}
                value={inputRegister.confirmPassword}
                placeholder="Xác nhận mật khẩu"
                type="password"
              />
              <p className="text-red-500 font-medium">
                {errors.confirmPassword}
              </p>
            </div>
          </div>
          <div>
            <button className="group relative flex w-full justify-center rounded-lg border border-transparent bg-primary py-4 px-4 text-base font-bold text-black hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-background-dark font-display transition-colors">
              Đăng ký
            </button>
          </div>
        </form>
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-background-light dark:bg-background-dark px-2 text-gray-500 dark:text-gray-400 font-display">
              Hoặc đăng ký với
            </span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => {
              window.location.href = `${import.meta.env.VITE_API_URL || "http://localhost:3002"}/api/auths/google/register`;
            }}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark py-3 px-4 text-center text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-background-dark focus:ring-gray-500 font-display">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              viewBox="0 0 48 48"
            >
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            Google
          </button>
          <button className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-background-light dark:bg-background-dark py-3 px-4 text-center text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-background-dark focus:ring-gray-500 font-display">
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                clipRule="evenodd"
                d="M20 10c0-5.523-4.477-10-10-10S0 4.477 0 10c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V10h2.54V7.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V10h2.773l-.443 2.89h-2.33v6.988C16.343 19.128 20 14.991 20 10z"
                fillRule="evenodd"
              />
            </svg>
            Facebook
          </button>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
