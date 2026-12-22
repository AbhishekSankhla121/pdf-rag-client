"use client"


import { MdOutlineFileUpload } from "react-icons/md";

export const FileUploadComponent =()=>{

    const handleFileUploadButton =()=>{
        const el = document.createElement("input");
        el.setAttribute('type','file')
        el.setAttribute('accept',"application/pdf")
        el.addEventListener("change",(ev)=>{
            if(el.files && el.files.length>0){
                const file = el.files.item(0)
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