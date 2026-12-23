"use client"
import { useAuth } from "@clerk/nextjs";

import { MdOutlineFileUpload } from "react-icons/md";
const url ="http://localhost:5000"
export const FileUploadComponent =()=>{
   const { userId, isLoaded, isSignedIn } = useAuth();
    const handleFileUploadButton =()=>{
        const el = document.createElement("input");
        if (!isLoaded || !isSignedIn || !userId) {
    console.log("User not authenticated");
    return;
}
        el.setAttribute('type','file')
        el.setAttribute('accept',"application/pdf")
        el.addEventListener("change",async(ev)=>{
            if(el.files && el.files.length>0){
                const file = el.files.item(0)
                if(file){
                const formData = new FormData()
                
                    formData.append("pdf", file);
                   formData.append("userID", userId);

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