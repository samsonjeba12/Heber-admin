/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import {
  Filter, Search, ChevronLeft, ChevronRight, Building
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import Department_New from "@/components/forms_new/Department_New";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchDepartments, setSearchTerm, setPage, setLimit } from "@/features/department/departmentSlice";

const Department = () => {
  const dispatch = useAppDispatch();
 
  const departmentsState = useAppSelector((state) => state.departments);
 
  const departments = departmentsState?.departments || [];
  const loading = departmentsState?.loading || false;
  const error = departmentsState?.error || null;
  const searchTerm = departmentsState?.searchTerm || '';
  const page = departmentsState?.page || 1;
  const limit = departmentsState?.limit || 25;

  const [filteredDepartments, setFilteredDepartments] = useState<any[]>([]);
  const [paginatedDepartments, setPaginatedDepartments] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedDepartment, setSelectedDepartment] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isNewDepartmentDialogOpen, setIsNewDepartmentDialogOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchDepartments());
  }, [dispatch]);

  useEffect(() => { 
    const filtered = departments.filter(dept =>
      dept.department_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.programs?.some(program =>
        program.program_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        program.program_name?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
    setFilteredDepartments(filtered);
 
    const total = Math.ceil(filtered.length / limit);
    setTotalPages(total || 1);
 
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    setPaginatedDepartments(filtered.slice(startIndex, endIndex));
  }, [departments, searchTerm, page, limit]);

  // Helper function to count programs, years, and sections
  // const getDepartmentStats = (department: any) => {
  //   const programCount = department.programs?.length || 0;
  //   let yearCount = 0;
  //   let sectionCount = 0;

  //   department.programs?.forEach((program: any) => {
  //     yearCount += program.years?.length || 0;
  //     program.years?.forEach((year: any) => {
  //       sectionCount += year.sections?.length || 0;
  //     });
  //   });

  //   return { programCount, yearCount, sectionCount };
  // };

  // Helper function to sort years numerically (FIXED: create new array)
  const sortYears = (years: any[] | undefined) => {
    if (!years) return [];
    return [...years].sort((a, b) => a.year - b.year);
  };

  // Helper function to sort sections numerically by name (FIXED: create new array)
  const sortSections = (sections: any[] | undefined) => {
    if (!sections) return [];
    return [...sections].sort((a, b) => {
      // Extract numbers from section names for comparison
      const numA = parseInt(a.section_name.match(/\d+/)?.[0] || "0");
      const numB = parseInt(b.section_name.match(/\d+/)?.[0] || "0");
      return numA - numB;
    });
  };

  const handleSearchChange = (term: string) => {
    dispatch(setSearchTerm(term));
    dispatch(setPage(1));
  };

  const handlePageChange = (newPage: number) => {
    dispatch(setPage(newPage));
  };

  const handleLimitChange = (newLimit: number) => {
    dispatch(setLimit(newLimit));
  };

  const openDepartmentDetails = (department: any) => {
    setSelectedDepartment(department);
    setIsDialogOpen(true);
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
          className={`px-3 py-1 rounded border ${currentPage === i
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
          <div className="text-center py-8">Loading departments...</div>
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
    <>
      <div className="w-auto flex justify-center">
        <div className="capitalize border shadow rounded-sm p-4 flex flex-col gap-3 w-full lg:w-10/12 justify-center">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">departments</h3>
            <button
              onClick={() => setIsNewDepartmentDialogOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm"
            >
              Add Department
            </button>
          </div>
          <hr className="m-2" />

          <div className='flex items-center gap-5 max-md:flex-wrap justify-between'>
            <span className='flex items-center justify-end gap-3 ml-5'>
              <Filter />
              <div className="relative">
                <input
                  type="text"
                  placeholder='Search Departments...'
                  className='border-2 rounded-md p-1 pl-8'
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
                <Search className='absolute left-2 top-1/2 transform -translate-y-1/2 w-4 text-gray-500' />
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

          {/* Department Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
            {paginatedDepartments.length > 0 ? (
              paginatedDepartments.map((dept) => {
                //  const stats = getDepartmentStats(dept);

                return (
                  <div
                    key={`dept-${dept._id}`}
                    className="border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => openDepartmentDetails(dept)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Building className="w-6 h-6 text-blue-600" />
                      <span className="text-xs text-gray-500">
                        {dept.createdAt ? new Date(dept.createdAt).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>

                    <h3 className="font-semibold text-lg mb-3 truncate">{dept.department_name}</h3>

                    {/* <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-blue-50 rounded p-2">
                        <BookOpen className="w-4 h-4 mx-auto text-blue-600 mb-1" />
                        <p className="text-sm font-medium">{stats.programCount}</p>
                        <p className="text-xs text-gray-600">Programs</p>
                      </div>
                      
                      <div className="bg-green-50 rounded p-2">
                        <Calendar className="w-4 h-4 mx-auto text-green-600 mb-1" />
                        <p className="text-sm font-medium">{stats.yearCount}</p>
                        <p className="text-xs text-gray-600">Years</p>
                      </div>
                      
                      <div className="bg-purple-50 rounded p-2">
                        <Users className="w-4 h-4 mx-auto text-purple-600 mb-1" />
                        <p className="text-sm font-medium">{stats.sectionCount}</p>
                        <p className="text-xs text-gray-600">Sections</p>
                      </div>
                    </div> */}

                    {dept.programs && dept.programs.length > 0 && (
                      <div className="mt-3 pt-2 border-t">
                        <p className="text-xs text-gray-600 mb-1">Programs:</p>
                        <div className="flex flex-wrap gap-1">
                          {dept.programs.slice(0, 3).map((program: any) => (
                            <span
                              key={program._id}
                              className="text-xs bg-gray-100 px-2 py-1 rounded"
                            >
                              {program.program_id}
                            </span>
                          ))}
                          {dept.programs.length > 3 && (
                            <span className="text-xs text-gray-500">
                              +{dept.programs.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-8">
                {searchTerm ? "No departments found matching your search" : "No departments available"}
              </div>
            )}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-gray-600">
                Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, filteredDepartments.length)} of {filteredDepartments.length} departments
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

      {/* Department Details Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          {selectedDepartment && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  {selectedDepartment.department_name}
                </DialogTitle>
                <DialogDescription>
                  Department details and programs
                </DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <h4 className="font-semibold mb-3">Programs</h4>
                {selectedDepartment.programs?.map((program: any) => (
                  <div key={`program-${program._id}`} className="mb-6 border-b pb-4">
                    <h5 className="font-semibold text-lg mb-2">
                      {program.program_name} ({program.program_id})
                    </h5>

                    <div className="pl-4">
                      {sortYears(program.years)?.map((year: any) => (
                        <div key={`year-${year._id}`} className="mb-4">
                          <h6 className="font-medium mb-2">Year {year.year}</h6>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {sortSections(year.sections)?.map((section: any) => (
                              <div key={`section-${section._id}`} className="bg-gray-50 p-3 rounded border">
                                <p className="font-medium">
                                  Section {section.section_name} ({section.section_shift})
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {(!selectedDepartment.programs || selectedDepartment.programs.length === 0) && (
                  <p className="text-gray-500">No programs available for this department.</p>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* New Department Dialog */}
      <Dialog open={isNewDepartmentDialogOpen} onOpenChange={setIsNewDepartmentDialogOpen}>
        <DialogContent>
          <Department_New onSuccess={() => setIsNewDepartmentDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Department;