import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "../../utils/axiosConfig";

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get("token");

      if (!token) {
        setStatus("error");
        setMessage("Link xác thực không hợp lệ");
        return;
      }

      try {
        const response = await axios.get(`/auths/verify-email?token=${token}`);
        setStatus("success");
        setMessage(response.data.message || "Xác thực email thành công!");
        
        // Chuyển hướng về trang chủ sau 3 giây
        setTimeout(() => {
          navigate("/");
        }, 3000);
      } catch (error: any) {
        setStatus("error");
        setMessage(
          error?.response?.data?.message || "Có lỗi xảy ra khi xác thực email"
        );
      }
    };

    verifyEmail();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-lg shadow-lg p-8">
        {status === "loading" && (
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              Đang xác thực email...
            </h2>
            <p className="text-slate-600 dark:text-slate-400">
              Vui lòng đợi trong giây lát
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
              <svg
                className="h-6 w-6 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              Xác thực thành công!
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              {message}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-500">
              Bạn sẽ được chuyển hướng về trang chủ trong giây lát...
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
              <svg
                className="h-6 w-6 text-red-600 dark:text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              Xác thực thất bại
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {message}
            </p>
            <button
              onClick={() => navigate("/")}
              className="px-6 py-2 bg-primary hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
            >
              Về trang chủ
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default VerifyEmailPage;
