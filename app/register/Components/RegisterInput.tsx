interface RegisterProps {
  inputType: string;
  inputValue: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function RegisterInput({ inputType, inputValue, onChange }: RegisterProps) {
  return (
    inputType !== 'confirmPassword' ? (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor={inputType.toLowerCase()}>
        {inputType}:
      </label>
        <input
            type={inputType.toLowerCase()}
            id={inputType.toLowerCase()}
            name={inputType.toLowerCase()}
            value={inputValue}
            onChange={onChange}
            className="w-full border border-black px-3 py-2 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
    </div> ) : (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2" htmlFor={inputType}>
        Confirm Password:
      </label>
        <input
            type="password"
            id={inputType}
            name={inputType}
            value={inputValue}
            onChange={onChange}
            className="w-full border border-black px-3 py-2 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
        />
    </div>
    )
  );
}
