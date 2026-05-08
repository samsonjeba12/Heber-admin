import {DialogClose} from "@radix-ui/react-dialog"

const Course_New = () => {
  return (
    <>
        <h3 className="text-primary font-bold text-lg text-center capitalize">add new course</h3>
        <form className="grid grid-cols-2 gap-4 justify-center">
            <div className="relative">
                <input className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md" type="number" />
                <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">academic year</label>
            </div>
            <div className="relative">
                <input type="text" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">course code</label>
            </div>
            <div className="relative">
                <input type="number" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">course title</label>
            </div>
            <div className="relative">
                <input type="number" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">credits</label>
            </div>
            <div className="relative">
                <input type="number" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md"/>
                <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no. of hours</label>
            </div>
            <div className="relative">
            <input type="file" className="border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-md w-11/12 max-md:w-full opacity-1"/>
            <label className="border-2 absolute left-0 p-1 px-2 py-2 rounded h-full w-11/12 max-md:w-full text-gray-600">Upload Syllabus</label>
            </div>
            <div>
            </div>
        </form>
        <div className="flex w-full justify-around">
            <DialogClose asChild>
                <button type="button" className="border rounded-sm p-2 bg-orange-400 text-white">cancel</button>
            </DialogClose>
            <button type="button" className="border rounded-sm p-2 bg-green-700 text-white">submit</button>
        </div>
        </>
  )
}

export default Course_New