export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md text-center">
        <h1 className="text-3xl font-bold mb-8 text-gray-900">Welcome</h1>
        <p className="text-gray-600 mb-8">Please choose an option to continue:</p>
        <div className="flex flex-col gap-4">
          <a
            href="/login"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Login
          </a>
          <a
            href="/register"
            className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Register
          </a>
        </div>
      </div>
    </div>
  );
}
