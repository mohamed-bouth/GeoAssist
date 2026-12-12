import RegisterForm from "../components/RegisterForm";
import BrandPanel from "../../../components/BrandPanel";
import Brand from "../../../components/Brand";
import Copyright from "../../../components/Copyright";

export default function RegisterPage(){
    return      <>
          <main className="grid min-h-svh bg-[#f6f8f7] lg:grid-cols-[54%_46%]">
            <BrandPanel />
    
            <div className="order-1 grid grid-rows-[auto_1fr_auto] px-[clamp(1.25rem,3.65vw,4rem)] pt-[clamp(1.65rem,4.65vh,3.5rem)] pb-[clamp(1.65rem,4.1vh,3rem)] lg:order-2">
              <header className="flex min-h-11 flex-wrap items-center justify-between gap-x-5 gap-y-4 lg:justify-end">
                <div className="lg:hidden">
                  <Brand />
                </div>
    
                <p className="hidden items-center gap-2 rounded-full border border-[#dce7e3] bg-[#f9fbfa] px-3 py-1.5 font-mono text-[9px] leading-4 font-medium tracking-[.13em] text-[#4d665f] uppercase min-[490px]:flex sm:text-[10px]">
                  <span className="size-1.5 rounded-full bg-[#23967d]" />
                  Workspace portal
                </p>
              </header>
    
              <div className="flex items-center justify-center py-[clamp(2.5rem,7vh,4.5rem)] lg:py-9">
                <RegisterForm />
              </div>
    
              <Copyright className="hidden lg:block" />
            </div>
    
            <Copyright className="order-3 px-5 py-5 lg:hidden" />
          </main>
        </>
}