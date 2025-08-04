import UserRegistrationForm from "../components/UserRegistrationForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen w-full bg-gray-50 flex flex-col">
      <header className="w-full py-10 bg-white shadow border-b border-gray-200">
        <h1
          className="
            text-5xl font-extrabold text-blue-700 mb-0 text-center tracking-tight
            transition-transform duration-300 ease-in-out
            hover:scale-105 hover:drop-shadow-lg
            animate-floatUpDown
          "
          style={{ willChange: "transform" }}
        >
          Register User
        </h1>
      </header>
      <main className="w-full flex justify-center bg-gray-50 py-14 px-2">
        <div className="w-full max-w-[1240px] flex flex-col md:flex-row items-stretch">
          <div
            className="
              flex-1 flex flex-col justify-center px-0 sm:px-10
              transition-transform duration-500 ease-in-out
              hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-300/50
            "
          >
            <UserRegistrationForm />
          </div>
        </div>
      </main>
    </div>
  );
}
