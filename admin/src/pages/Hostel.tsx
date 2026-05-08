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
import Hostel_New from "@/components/forms_new/Hostel_New"

const Hostel=()=> {
  const data = [
    {
      hostel_code:"s",
      hostel_name:"schwartz hostel",
      no_floors:"3",
      no_rooms:"150",
      created_at:"12-25-2001 11:11am",
    },
    {
      hostel_code:"d",
      hostel_name:"dodson hostel",
      no_floors:"4",
      no_rooms:"200",
      created_at:"12-25-2001 11:11am",
    },
    {
      hostel_code:"g",
      hostel_name:"gardiner hostel",
      no_floors:"4",
      no_rooms:"300",
      created_at:"12-25-2001 11:11am",
    }
  ]
  return (
    <Dialog>
    <div className="w-auto flex justify-center">
      <div className="capitalize border shadow rounded-sm p-4 flex flex-col gap-3 w-full lg:w-10/12 justify-center">
        <h3 className="text-lg font-semibold">hostel selection</h3>
        <hr className="m-2" />

        <div className='flex items-center gap-5 max-md:flex-wrap justify-between'>
        <span className='flex items-center justify-end gap-3 ml-5'><Filter/>
          <input type="text" placeholder='Search Hostels...' className='border-2 rounded-md p-1 relative'/>
          <Search className='absolute w-5 mr-2 text-gray-500'/>
        </span>
        <div className='flex gap-10 px-6'>
            <DialogTrigger>
                <button type="button" className='flex gap-2 cursor-pointer bg-green-900 p-2 rounded text-white capitalize'><Plus/> add</button>
            </DialogTrigger>
            <DialogTrigger>
                <button type="button" className='flex gap-2 cursor-pointer bg-red-700 p-2 rounded text-white capitalize'><Upload/>export</button>
            </DialogTrigger>
            <DialogTrigger>
                <button type="button" className='flex gap-2 cursor-pointer bg-blue-800 p-2 rounded text-white capitalize'><Download/>import</button>
            </DialogTrigger>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>hostel code</TableHead>
              <TableHead>hostel name</TableHead>
              <TableHead>no. of floors</TableHead>
              <TableHead>no. of rooms</TableHead>
              <TableHead>created At</TableHead>
              <TableHead>action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
           {data && data.map((dt)=>
           (
            <TableRow>
              <TableCell>{dt?.hostel_code}</TableCell>
              <TableCell>{dt?.hostel_name}</TableCell>
              <TableCell>{dt?.no_floors}</TableCell>
              <TableCell>{dt?.no_rooms}</TableCell>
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
          <Hostel_New/>
      </DialogContent>
    </Dialog>
  )
}

export default Hostel;