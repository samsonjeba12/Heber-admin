import {DialogClose} from "@radix-ui/react-dialog"

const Hostel_New = () => {
  return (
    <>
            <h3 className="text-primary font-bold text-lg text-center capitalize">add new hostel</h3>
            <form className="grid grid-cols-2 gap-4 justify-center">
                <div className="relative">
                    <input type="text" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">hostel code</label>
                </div>
                <div className="relative">
                    <input type="number" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">hostel name</label>
                </div>
                <div className="relative">
                    <input type="number" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no. of floors</label>
                </div>
                <div className="relative">
                    <input type="text" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no. of rooms</label>
                </div> 
                <div>
                </div>
            </form>
            <div className="flex w-full justify-around">
                <DialogClose>
                    <button type="button" className="border rounded-sm p-2 bg-orange-400 text-white">cancel</button>
                </DialogClose>
                    
                    <button type="button" className="border rounded-sm p-2 bg-green-700 text-white">submit</button>
            </div>
</>
  )
}

export default Hostel_New