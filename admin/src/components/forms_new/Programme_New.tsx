import { DialogClose } from "@radix-ui/react-dialog"

const Programme_New = () => {
  return (
  <>
            <h3 className="text-primary font-bold text-lg text-center capitalize">add new programme</h3>
            <form className="grid grid-cols-2 gap-4 justify-center">
                    <select name="" id="" className="border-2 rounded-sm px-2 py-2 text-md w-11/12">
                        <option value="" hidden>stream</option>
                        <option value="ug">aided</option>
                        <option value="pg">self-financed</option>
                    </select>
                    <select name="" id="" className="border-2 rounded-sm p-1 px-2 py-2 text-md w-11/12">
                        <option value="" hidden>programme type</option>
                        <option value="ug">ug</option>
                        <option value="pg">pg</option>
                    </select>
                <div className="relative">
                    <input type="number" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">programme name</label>
                </div>
                <div className="relative">
                    <input type="number" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">department name</label>
                </div>
                <div className="relative">
                    <input type="number" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no of months</label>
                </div>
                <div className="relative">
                    <input type="text" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no of semester</label>
                </div>
                <div className="relative w-auto">
                    <input type="email" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">shift</label>
                </div> 
                <div className="relative w-auto">
                    <textarea className="w-11/12 h-7/12 border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                    <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">description</label>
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

export default Programme_New