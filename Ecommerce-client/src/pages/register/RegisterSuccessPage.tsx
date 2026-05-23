import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../../redux/auth/authSlice";

function RegisterSuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const id = searchParams.get("id");
    const username = searchParams.get("username");
    const avatar = searchParams.get("avatar");
    const points = searchParams.get("points");
    const email = searchParams.get("email");
    const error = searchParams.get("error");

    if (error || !id || !username || !email) {
      navigate("/register?error=google_failed", { replace: true });
      return;
    }

    const handleLogin = async () => {
      dispatch(
        login({
          id: Number(id),
          username: username!,
          avatar: avatar ?? "",
          points: Number(points ?? 0),
          email: email!,
        }),
      );

      navigate("/", { replace: true });
    };

    handleLogin();
  }, []);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-gray-500">Đang hoàn tất đăng ký...</p>
      </div>
    </div>
  );
}

export default RegisterSuccessPage;
