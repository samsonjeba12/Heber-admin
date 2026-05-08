/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Filter, Search,  ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import Course_New from "@/components/forms_new/Course_New"; 
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchCourses, setSearchTerm, setPage, setLimit } from "@/features/course/courseSlice";

const Course = () => {
  const dispatch = useAppDispatch();
  const { courses, loading, error, searchTerm, page, limit } = useAppSelector((state) => state.courses);
  
  const [filteredCourses, setFilteredCourses] = useState<any[]>([]);
  const [paginatedCourses, setPaginatedCourses] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    dispatch(fetchCourses()); // Remove page/limit params since API doesn't support them
  }, [dispatch]);

  useEffect(() => {
    // Filter courses based on search term
    const filtered = courses.filter(course =>
      course.paper_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.paper_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.paper_type?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCourses(filtered);
    
    // Calculate total pages
    const total = Math.ceil(filtered.length / limit);
    setTotalPages(total || 1);
    
    // Apply pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    setPaginatedCourses(filtered.slice(startIndex, endIndex));
  }, [courses, searchTerm, page, limit]);

  const handleSearchChange = (term: string) => {
    dispatch(setSearchTerm(term));
    dispatch(setPage(1)); // Reset to first page when searching
  };

  const handlePageChange = (newPage: number) => {
    dispatch(setPage(newPage));
  };

  const handleLimitChange = (newLimit: number) => {
    dispatch(setLimit(newLimit));
    dispatch(setPage(1)); // Reset to first page when changing limit
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    const currentPage = page;

    // Show first page
    if (currentPage > 2) {
      buttons.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className="px-3 py-1 rounded border hover:bg-gray-100"
        >
          1
        </button>
      );
      if (currentPage > 3) {
        buttons.push(<span key="ellipsis1" className="px-2">...</span>);
      }
    }

    // Show pages around current page
    for (let i = Math.max(1, currentPage - 1); i <= Math.min(totalPages, currentPage + 1); i++) {
      buttons.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-1 rounded border ${
            currentPage === i
              ? 'bg-blue-600 text-white'
              : 'hover:bg-gray-100'
          }`}
        >
          {i}
        </button>
      );
    }

    // Show last page
    if (currentPage < totalPages - 1) {
      if (currentPage < totalPages - 2) {
        buttons.push(<span key="ellipsis2" className="px-2">...</span>);
      }
      buttons.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className="px-3 py-1 rounded border hover:bg-gray-100"
        >
          {totalPages}
        </button>
      );
    }

    return buttons;
  };

  if (loading) {
    return (
      <div className="w-auto flex justify-center">
        <div className="border shadow rounded-sm p-4 flex flex-col gap-3 w-full lg:w-10/12 justify-center">
          <div className="text-center py-8">Loading courses...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-auto flex justify-center">
        <div className="border shadow rounded-sm p-4 flex flex-col gap-3 w-full lg:w-10/12 justify-center">
          <div className="text-center py-8 text-red-500">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <Dialog>
      <div className="w-auto flex justify-center">
        <div className="capitalize border shadow rounded-sm p-4 flex flex-col gap-3 w-full lg:w-10/12 justify-center">
          <h3 className="text-lg font-semibold">courses</h3>
          <hr className="m-2" />

          <div className='flex items-center gap-5 max-md:flex-wrap justify-between'>
            <span className='flex items-center justify-end gap-3 ml-5'>
              <Filter/>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder='Search Courses...' 
                  className='border-2 rounded-md p-1 pl-8'
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
                <Search className='absolute left-2 top-1/2 transform -translate-y-1/2 w-4 text-gray-500'/>
              </div>
            </span>
            
            {/* Records per page selector */}
            <div className="flex items-center gap-2">
              <span className="text-sm">Show:</span>
              <select
                value={limit}
                onChange={(e) => handleLimitChange(Number(e.target.value))}
                className="border rounded p-1 text-sm"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span className="text-sm">records</span>
            </div>
          </div>

          <div className="rounded-md border w-full">
            <Table>
              <TableHeader>
                <TableRow className='capitalize'>
                  <TableHead>course code</TableHead>
                  <TableHead>course title</TableHead>
                  <TableHead>course type</TableHead>
                  <TableHead>language type</TableHead> 
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedCourses.length > 0 ? (
                  paginatedCourses.map((course) => (
                    <TableRow key={course._id}>
                      <TableCell className="uppercase">{course.paper_code}</TableCell>
                      <TableCell>{course.paper_title}</TableCell>
                      <TableCell>{course.paper_type}</TableCell>
                      <TableCell>{course.language_type}</TableCell> 
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      {searchTerm ? "No courses found matching your search" : "No courses available"}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-gray-600">
                Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, filteredCourses.length)} of {filteredCourses.length} courses
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {renderPaginationButtons()}

                <button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages}
                  className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <DialogContent>
        <Course_New/>
      </DialogContent>
    </Dialog>
  );
}

export default Course;