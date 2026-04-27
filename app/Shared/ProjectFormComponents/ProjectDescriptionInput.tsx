interface DescInputProps{
    descValue: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
}

export default function ProjectDescriptionInput({descValue, onChange}: DescInputProps){
    return(
        <section style={{ marginTop: '15px' }}>
            <p className="text-sm text-gray-700">
                Description:
            </p>
            <textarea 
                value={descValue} 
                onChange={onChange} 
                className="border p-2 w-full"
            />
        </section>
    )
}