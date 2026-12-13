
import {
  LockKeyhole,
  Mail,
  Eye,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { loginService } from "../services/auth.service";
import { useAuth } from "../context/AuthContext";
import Loader from "../../../components/Loader";

const fieldClass =
  "h-12 w-full rounded-lg border border-[#dce4e2] bg-[#fcfdfd] py-3 pl-10 pr-3 text-sm text-[#162b34] outline-none transition placeholder:text-[#607279] hover:border-[#a7bab7] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15";

export default function LoginForm() {
  const [values, setValues] = useState({});
  const [validationError, setValidationError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const { mutate, isError, isPending, error } = useMutation({
    mutationFn: loginService,

    onSuccess: (response) => {
      login(response.user, response.token);
      if(response.user.role === "client"){
        navigate("/profiles/client")
      }else{
        navigate("/profiles/technician");
      }  
    },

    onError: (error) => {
      console.error(error);
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    const { email, password } = values;

    if (!email?.trim()) {
      setValidationError("email is required.");
      return;
    }

    if (!password) {
      setValidationError("password is required.");
      return;
    }

    setValidationError("");
    mutate(values);
  }

  function handleChange(event) {
    setValidationError("");
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
  }

  return (
    <div className="w-full max-w-[448px]">
      <section className="rounded-[20px] border border-[#e0e7e4] bg-white px-[clamp(1.35rem,3.05vw,2.5rem)] py-[clamp(1.6rem,4.3vh,2.5rem)] shadow-[0_22px_52px_-30px_#29474430,0_3px_10px_-5px_#29474417]">

        {/* Header */}
        <div className="mb-6">
          <div className="mb-5 grid size-12 place-items-center rounded-[12px] border border-[#d6eee6] bg-[#eaf7f2] text-[#14786c]">
            <LockKeyhole size={22} strokeWidth={1.8} />
          </div>

          <h1 className="text-[clamp(1.85rem,2.65vw,2.375rem)] leading-[1.12] font-semibold tracking-[-.055em] text-[#152a33]">
            Welcome Back
          </h1>

          <p className="mt-2.5 text-sm leading-6 text-[#55696f]">
            Sign in to access your GeoAssist workspace.
          </p>
        </div>

        {/* Form */}
        <form noValidate onSubmit={handleSubmit}>
          <div className="space-y-[18px]">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-[13px] font-semibold text-[#23373f]"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[#657b81]"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  autoComplete="email"
                  className={fieldClass}
                  required
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-[13px] font-semibold text-[#23373f]"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[#657b81]"
                />

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className={`${fieldClass} pr-12`}
                  required
                  onChange={handleChange}
                />

                <Eye
                  size={17}
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[#657b81]"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          {validationError && <p className="mb-4 text-sm text-red-600" role="alert">{validationError}</p>}
          {isError && <p className="mb-4 text-sm text-red-600" role="alert">{error.response?.data?.message ?? error.message}</p>}
          <button
            type="submit"
            disabled={isPending}
            className="mt-8 group flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-[#087669] text-sm font-semibold text-white shadow-[0_3px_7px_#07544a24] transition hover:bg-[#08655b] disabled:cursor-not-allowed"
          >
            {isPending ? <Loader /> : "Sign In"}
            {!isPending && (
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-0.5"
              />
            )}
          </button>
        </form>
      </section>

    </div>
  );
}
