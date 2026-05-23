import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../../redux/auth/authSlice";

function GoogleAdminCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const id = searchParams.get("id");
    const username = searchParams.get("username");
    const role = searchParams.get("role");
    const email = searchParams.get("email");
    const error = searchParams.get("error");

    if (error || !id || !username || !role || !email) {
      navigate("/login?error=google_failed", { replace: true });
      return;
    }

    try {
      dispatch(
        login({
          accountId: Number(id),
          username: username!,
          role: role!,
          permissions: [], // Admin permissions can be loaded later
        }),
      );

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Google admin login error:", error);
      navigate("/login?error=login_failed", { replace: true });
    }
  }, [searchParams, navigate, dispatch]);

  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-gray-500">Vui lòng chờ...</p>
      </div>
    </div>
  );
}

export default GoogleAdminCallbackPage;
