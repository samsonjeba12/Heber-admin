import { DialogClose } from "@radix-ui/react-dialog"

interface Department_NewProps {
  onSuccess?: () => void;
}

const Department_New = ({ onSuccess }: Department_NewProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission logic here
    
    // Call onSuccess callback if provided
    if (onSuccess) {
      onSuccess();
    }
  };

  return (
    <>
      <h3 className="text-primary font-bold text-lg text-center capitalize">add new department</h3>
      <form className="grid grid-cols-2 gap-4 justify-center" onSubmit={handleSubmit}>
        <div className="relative">
          <input className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg" type="text" />
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">department code</label>
        </div>
        <div className="relative">
          <input type="text" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg"/>
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">department name</label>
        </div>
        <div className="relative">
          <input type="number" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg"/>
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no. of .UG</label>
        </div>
        <div className="relative">
          <input type="number" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg"/>
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no. of .PG</label>
        </div>
        <div className="relative">
          <input type="number" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg"/>
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">no. of .PhD</label>
        </div>
        <div className="relative">
          <input type="text" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg"/>
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">contact</label>
        </div>
        <div className="relative w-auto">
          <input type="email" className="boder border-2 rounded-sm p-1 px-2 py-2 z-10 relative text-lg"/>
          <label htmlFor="" className="absolute left-2 top-2 capitalize opacity-70 z-0">email</label>
        </div> 
        <div>
        </div>
        <div className="flex w-full justify-around col-span-2">
          <DialogClose asChild>
            <button type="button" className="border rounded-sm p-2 bg-orange-400 text-white">cancel</button>
          </DialogClose>
          <button type="submit" className="border rounded-sm p-2 bg-green-700 text-white">submit</button>
        </div>
      </form>
    </>
  );
}

export default Department_New;