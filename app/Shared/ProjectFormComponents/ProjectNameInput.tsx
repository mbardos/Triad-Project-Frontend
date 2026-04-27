interface NameInputProps{
    inputValue: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ProjectNameInput({inputValue, onChange}: NameInputProps){
    return(
        <div style={{ fontSize: '18px' }}>
            <p className="text-sm text-gray-700">
                Project Name:
            </p>
            <input 
                type="text" 
                value={inputValue}
                onChange={onChange}
                placeholder="*Required*"
                className="blank-input"
                style={{
                    border: '1px solid gray',
                    width: '100%',
                    padding: '0.5rem',
                    textAlign: 'left',
                    outline: 'none',
                    boxSizing: 'border-box',
                }}
            />
        </div>
    )
}