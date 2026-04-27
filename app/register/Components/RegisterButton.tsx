interface RegisterButtonProps {
  onLoginClick: () => void;
  buttonType: string;
}

export default function LoginButton({ onLoginClick, buttonType }: RegisterButtonProps) {
  return (
    buttonType === "Register" ? (
      <button 
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        type="submit"
      >
        {buttonType}
      </button>
    ) : (
      <button 
        className="w-full bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
        type="button"
        onClick={onLoginClick}
      >
        {buttonType}
      </button>
    )
  );
}