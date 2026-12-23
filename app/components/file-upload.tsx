"use client"


import { MdOutlineFileUpload } from "react-icons/md";
const url ="http://localhost:5000"
export const FileUploadComponent =()=>{

    const handleFileUploadButton =()=>{
        const el = document.createElement("input");
        el.setAttribute('type','file')
        el.setAttribute('accept',"application/pdf")
        el.addEventListener("change",async(ev)=>{
            if(el.files && el.files.length>0){
                const file = el.files.item(0)
                if(file){
                const formData = new FormData()
                formData.append('pdf',file)

                const res = await fetch(`${url}/upload/pdf`,{
                    method:"POST",
                    body: formData
                })
                console.log("fileupload sucessfully")
                }

            } 
        })
        el.click()
    }

    return<>
    <div className="bg-slate-900 text-white shadow-2xl flex justify-center item-center p-4 rounded-lg border-white border-2">
       <div onClick={handleFileUploadButton} className="flex justify-center items-center flex-col">
        <p>upload pdf file</p>
    <MdOutlineFileUpload />
       </div>

    </div>
    </>
}