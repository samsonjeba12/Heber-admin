import { Download, Filter, Search, Plus, Upload, Edit,Trash } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog"
import Warden_New from "@/components/forms_new/Warden_New"

const Wardens=()=> {
  const data = [
    {
      code:"s",
      hostel:"schwartz hostel",
      name:"sam daniel",
      designation:"sub warden",
      floor:"0",
      created_at:"12-25-2001 11:11am"
    },
    {
      code:"d",
      hostel:"dodson hostel",
      name:"preman",
      designation:"sub warden",
      floor:"2",
      created_at:"12-25-2001 11:11am"
    },
    {
      code:"g",
      hostel:"gardiner hostel",
      name:"chinnadurai",
      designation:"sub warden",
      floor:"1",
      created_at:"12-25-2001 11:11am"
    }
  ]
  return (
    <Dialog>
    <div className="w-auto flex justify-center">
      <div className="capitalize border shadow rounded-sm p-4 flex flex-col gap-3 w-full lg:w-10/12 justify-center">
        <h3 className="text-lg font-semibold">wardens details</h3>
        <hr className="m-2" />

        <div className='flex items-center gap-5 max-md:flex-wrap justify-between'>
        <span className='flex items-center justify-end gap-3 ml-5'><Filter/>
          <input type="text" placeholder='Search Wardens...' className='border-2 rounded-md p-1 relative'/>
          <Search className='absolute w-5 mr-2 text-gray-500'/>
        </span>
        <div className='flex gap-10 px-6'>
            <DialogTrigger>
                <button type="button" className='flex gap-2 cursor-pointer bg-green-900 p-2 rounded text-white capitalize'><Plus/> add</button>
            </DialogTrigger>
           
                <button type="button" className='flex gap-2 cursor-pointer bg-red-700 p-2 rounded text-white capitalize'><Upload/>export</button>
                <button type="button" className='flex gap-2 cursor-pointer bg-blue-800 p-2 rounded text-white capitalize'><Download/>import</button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>hostel code</TableHead>
              <TableHead>hostel name</TableHead>
              <TableHead>warden name</TableHead>
              <TableHead>designation</TableHead>
              <TableHead>floor</TableHead>
              <TableHead>created At</TableHead>
              <TableHead>action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data&& data.map((dt)=>
            (
              <TableRow>
                <TableCell>{dt?.code}</TableCell>
                <TableCell>{dt?.hostel}</TableCell>
                <TableCell>{dt?.name}</TableCell>
                <TableCell>{dt?.designation}</TableCell>
                <TableCell>{dt?.floor}</TableCell>
                <TableCell>{dt?.created_at}</TableCell>
                <TableCell><button><Edit className="w-5 text-blue-800"/></button> <button><Trash className="w-5 text-red-500"/></button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      </div>
    </div>
        <DialogContent>
          <Warden_New/>
      </DialogContent>
    </Dialog>
  )
}

export default Wardens;