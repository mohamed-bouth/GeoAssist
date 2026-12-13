
import {
  UserRound,
  Mail,
  LockKeyhole,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { registerService } from "../services/auth.service";
import Loader from "../../../components/Loader";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router"

import { useMutation } from "@tanstack/react-query";

const fieldClass =
  "h-12 w-full rounded-lg border border-[#dce4e2] bg-[#fcfdfd] py-3 pl-10 pr-3 text-sm text-[#162b34] outline-none transition placeholder:text-[#607279] hover:border-[#a7bab7] focus:border-[#0b8273] focus:ring-3 focus:ring-[#087c6e]/15";

export default function RegisterForm() {

    const [values, setValues] = useState({})
    const [validationError, setValidationError] = useState("")
    const { login } = useAuth()
    const navigate = useNavigate()

    const {mutate, isError, isPending, error} = useMutation({
      mutationFn: registerService,

      onSuccess: (response) => {
        login(response.data.user, response.data.token)

        navigate("/profiles/client")
      },

      onError: (error) => {
        console.error(error)
      }
    })

    async function handleSubmit(event){
        event.preventDefault();

        const {name, email, password, passwordConfirmation} = values

        if(!name){
            setValidationError("email is required.");
            return
        }
        
        if(!email.trim()){
            setValidationError("email is required.");
            return
        }

        if(!password){
            setValidationError("password is required.");
            return
        }

        if(password !== passwordConfirmation){
            setValidationError("password and confirm Passowrd doesn't match");
            return
        }

        setValidationError("")

        mutate(values)

    }

    function handleChange(event) {
        setValidationError("")
        const {name, value} = event.target
        setValues({...values, [name]: value})
    }

  return (
    <div className="w-full max-w-[448px]">
      <section className="rounded-[20px] border border-[#e0e7e4] bg-white px-[clamp(1.35rem,3.05vw,2.5rem)] py-[clamp(1.6rem,4.3vh,2.5rem)] shadow-[0_22px_52px_-30px_#29474430,0_3px_10px_-5px_#29474417]">

        {/* Header */}
        <div className="mb-6">
          <div className="mb-5 grid size-12 place-items-center rounded-[12px] border border-[#d6eee6] bg-[#eaf7f2] text-[#14786c]">
            <UserPlus size={22} strokeWidth={1.8} />
          </div>

          <h1 className="text-[clamp(1.85rem,2.65vw,2.375rem)] leading-[1.12] font-semibold tracking-[-.055em] text-[#152a33]">
            Create Account
          </h1>

          <p className="mt-2.5 text-sm leading-6 text-[#55696f]">
            Create your GeoAssist account to access the workspace.
          </p>
        </div>

        {/* Registration Form */}
        <form noValidate onSubmit={handleSubmit}>
          <div className="space-y-[18px]">

            {/* Full Name */}
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-[13px] font-semibold text-[#23373f]"
              >
                Full name
              </label>

              <div className="relative">
                <UserRound
                  size={17}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[#657b81]"
                />

                <input
                  id="fullName"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  className={fieldClass}
                  required
                  onChange={handleChange}
                />
              </div>
            </div>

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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  className={fieldClass}
                  required
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="passwordConfirmation"
                className="mb-2 block text-[13px] font-semibold text-[#23373f]"
              >
                Confirm password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="absolute top-1/2 left-3.5 -translate-y-1/2 text-[#657b81]"
                />

                <input
                  id="passwordConfirmation"
                  name="passwordConfirmation"
                  type="password"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  className={fieldClass}
                  required
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          {validationError && <p className="mb-4 text-sm text-red-600" role="alert">{validationError}</p>}
          {isError && <p className="mb-4 text-sm text-red-600" role="alert">{error.message}</p>}
          {isPending ? 
            <button disabled type="submit" className="mt-8 flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-[#087669] text-sm font-semibold text-white shadow-[0_3px_7px_#07544a24] transition hover:bg-[#08655b]">
                <Loader/>
            </button> 
          :<button type="submit" className="mt-8 flex h-12 w-full items-center justify-center gap-2.5 rounded-lg bg-[#087669] text-sm font-semibold text-white shadow-[0_3px_7px_#07544a24] transition hover:bg-[#08655b]">
                Create Account
                <UserPlus size={17} />
          </button>}
        </form>
      </section>
    </div>
  );
}
