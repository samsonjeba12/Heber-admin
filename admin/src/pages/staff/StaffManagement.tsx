/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Trash2, Edit, Eye, Plus, Search, Filter, CalendarIcon } from 'lucide-react';
import { format,  } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { Staff } from '@/types/staff';
import { staffService } from '@/services/staffService';

// Utility functions for date conversion
const convertDBDateToDate = (dbDate: string): Date | undefined => {
  if (!dbDate) return undefined;
  // Parse DD-MM-YYYY format
  const [day, month, year] = dbDate.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const convertDateToDBFormat = (date: Date | undefined): string => {
  if (!date) return '';
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatDateForDisplay = (dbDate: string): string => {
  if (!dbDate) return '';
  // Already in DD-MM-YYYY format, just return as is
  return dbDate;
};

interface StaffManagementState {
  staffList: Staff[];
  currentStaff: Staff | null;
  loading: boolean;
  error: string | null;
  searchTerm: string;
  filterGender: string;
  filterEmployeeType: string;
  selectedStaff: Staff | null;
  isCreateDialogOpen: boolean;
  isEditDialogOpen: boolean;
  // Pagination
  currentPage: number;
  itemsPerPage: number;
}

class StaffManagement extends React.Component<object, StaffManagementState> {
  constructor(props: object) {
    super(props);

    this.state = {
      staffList: [],
      currentStaff: null,
      loading: false,
      error: null,
      searchTerm: '',
      filterGender: 'all',
      filterEmployeeType: 'all',
      selectedStaff: null,
      isCreateDialogOpen: false,
      isEditDialogOpen: false,
      // Pagination
      currentPage: 1,
      itemsPerPage: 10,
    };

    // Bind methods
    this.fetchStaff = this.fetchStaff.bind(this);
    this.handleCreateSubmit = this.handleCreateSubmit.bind(this);
    this.handleUpdateSubmit = this.handleUpdateSubmit.bind(this);
    this.handleDeleteStaff = this.handleDeleteStaff.bind(this);
    this.handleViewStaff = this.handleViewStaff.bind(this);
    this.handleSearchChange = this.handleSearchChange.bind(this);
    this.handleGenderFilterChange = this.handleGenderFilterChange.bind(this);
    this.handleEmployeeTypeFilterChange = this.handleEmployeeTypeFilterChange.bind(this);
    this.openCreateDialog = this.openCreateDialog.bind(this);
    this.closeCreateDialog = this.closeCreateDialog.bind(this);
    this.openEditDialog = this.openEditDialog.bind(this);
    this.closeEditDialog = this.closeEditDialog.bind(this);
    this.clearError = this.clearError.bind(this);
  }

  componentDidMount() {
    this.fetchStaff();
  }

  async fetchStaff() {
    this.setState({ loading: true, error: null });
    try {
      const response = await staffService.getAll();
      this.setState({
        staffList: response.data,
        loading: false
      });
    } catch (error: any) {
      this.setState({
        error: error.response?.data?.message || 'Failed to fetch staff',
        loading: false
      });
    }
  }

  async fetchStaffById(id: string) {
    try {
      const response = await staffService.getById(id);
      this.setState({ currentStaff: response.data });
    } catch (error: any) {
      this.setState({
        error: error.response?.data?.message || 'Failed to fetch staff details'
      });
    }
  }

  async handleCreateSubmit(formData: any) {
    this.setState({ loading: true, error: null });
    try {
      const response = await staffService.create(formData);
      this.setState(prevState => ({
        staffList: [...prevState.staffList, response.data.data],
        loading: false,
        isCreateDialogOpen: false
      }));
    } catch (error: any) {
      this.setState({
        error: error.response?.data?.message || 'Failed to create staff',
        loading: false
      });
    }
  }

  async handleUpdateSubmit(id: string, formData: any) {
    this.setState({ loading: true, error: null });
    try {
      const response = await staffService.update(id, formData);
      this.setState(prevState => ({
        staffList: prevState.staffList.map(staff =>
          staff._id === id ? response.data.data : staff
        ),
        currentStaff: response.data.data,
        loading: false,
        isEditDialogOpen: false
      }));
    } catch (error: any) {
      this.setState({
        error: error.response?.data?.message || 'Failed to update staff',
        loading: false
      });
    }
  }

  async handleDeleteStaff(id: string) {
    this.setState({ loading: true, error: null });
    try {
      await staffService.delete(id);
      this.setState(prevState => ({
        staffList: prevState.staffList.filter(staff => staff._id !== id),
        loading: false
      }));
    } catch (error: any) {
      this.setState({
        error: error.response?.data?.message || 'Failed to delete staff',
        loading: false
      });
    }
  }

  async handleViewStaff(id: string) {
    try {
      const response = await staffService.getById(id);
      this.setState({ selectedStaff: response.data });
    } catch (error: any) {
      this.setState({
        error: error.response?.data?.message || 'Failed to fetch staff details'
      });
    }
  }

  handleSearchChange(event: React.ChangeEvent<HTMLInputElement>) {
    this.setState({
      searchTerm: event.target.value,
      currentPage: 1
    });
  }

  handleGenderFilterChange(value: string) {
    this.setState({
      filterGender: value,
      currentPage: 1
    });
  }

  handleEmployeeTypeFilterChange(value: string) {
    this.setState({
      filterEmployeeType: value,
      currentPage: 1
    });
  }

  getPaginatedStaff(filteredStaff: Staff[]) {
    const { currentPage, itemsPerPage } = this.state;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    return filteredStaff.slice(startIndex, endIndex);
  }
  
  goToPreviousPage = () => {
    this.setState(prev => ({
      currentPage: Math.max(prev.currentPage - 1, 1),
    }));
  };

  goToNextPage = (totalPages: number) => {
    this.setState(prev => ({
      currentPage: Math.min(prev.currentPage + 1, totalPages),
    }));
  };

  goToPage = (page: number) => {
    this.setState({ currentPage: page });
  };

  openCreateDialog() {
    this.setState({ isCreateDialogOpen: true });
  }

  closeCreateDialog() {
    this.setState({
      isCreateDialogOpen: false,
      currentStaff: null
    });
  }

  openEditDialog(staff: Staff) {
    this.setState({
      isEditDialogOpen: true,
      currentStaff: staff
    });
  }

  closeEditDialog() {
    this.setState({
      isEditDialogOpen: false,
      currentStaff: null
    });
  }

  clearError() {
    this.setState({ error: null });
  }

  getFilteredStaff() {
    const { staffList, searchTerm, filterGender, filterEmployeeType } = this.state;

    return staffList.filter((staff: Staff) => {
      const matchesSearch = searchTerm === '' ||
        staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.staff_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.college_email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesGender = filterGender === 'all' || staff.gender === filterGender;
      
      // This is a placeholder - adjust based on your actual employee type field
      const matchesEmployeeType = filterEmployeeType === 'all' || 
        (filterEmployeeType === 'teaching' && staff.designation?.toLowerCase().includes('professor')) ||
        (filterEmployeeType === 'non-teaching' && !staff.designation?.toLowerCase().includes('professor'));

      return matchesSearch && matchesGender && matchesEmployeeType;
    });
  }

  render() {
    const {
      loading,
      error,
      searchTerm,
      filterGender,
      filterEmployeeType,
      selectedStaff,
      isCreateDialogOpen,
      isEditDialogOpen,
      currentStaff
    } = this.state;

    const filteredStaff = this.getFilteredStaff();
    const { currentPage, itemsPerPage } = this.state;

    const totalPages = Math.ceil(filteredStaff.length / itemsPerPage);
    const paginatedStaff = this.getPaginatedStaff(filteredStaff);

    return (
      <div className="container mx-auto py-6 space-y-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Staff Management</h1>
            <p className="text-muted-foreground">
              Manage staff members, their details and employment information
            </p>
          </div>
          <Button onClick={this.openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Staff
          </Button>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive">
            <div className="flex justify-between items-center">
              <AlertDescription>{error}</AlertDescription>
              <button
                onClick={this.clearError}
                className="ml-4 text-sm hover:underline"
              >
                Dismiss
              </button>
            </div>
          </Alert>
        )}

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex-1 w-full">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search staff by name, ID, or email..."
                    className="pl-8"
                    value={searchTerm}
                    onChange={this.handleSearchChange}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={filterGender} onValueChange={this.handleGenderFilterChange}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Genders</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <Select value={filterEmployeeType} onValueChange={this.handleEmployeeTypeFilterChange}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by Employee Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="teaching">Teaching</SelectItem>
                    <SelectItem value="non-teaching">Non Teaching</SelectItem> 
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Staff List Table */}
        <Card>
          <CardHeader>
            <CardTitle>Staff Members</CardTitle>
            <CardDescription>
              Total {filteredStaff.length} staff members found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredStaff.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No staff members found</p>
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Joining Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedStaff.map((staff: Staff) => (
                      <TableRow key={staff._id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span>{staff.staff_id}</span>
                            <span className="text-xs text-muted-foreground">
                              Alt: {staff.alt_staffid}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {staff.salute} {staff.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              DOB: {formatDateForDisplay(staff.dob)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              staff.gender === 'Male'
                                ? 'default'
                                : staff.gender === 'Female'
                                  ? 'secondary'
                                  : 'outline'
                            }
                          >
                            {staff.gender}
                          </Badge>
                        </TableCell>
                        <TableCell>{staff.designation}</TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span>{staff.department_name}</span>
                            <span className="text-xs text-muted-foreground">
                              Code: {staff.department_code}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>{staff.college_email}</TableCell>
                        <TableCell>
                          {formatDateForDisplay(staff.joining_date)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => this.handleViewStaff(staff.staff_id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => this.openEditDialog(staff)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>

                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the staff
                                    member "{staff.name}" and remove all associated data.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => this.handleDeleteStaff(staff._id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-3">
            {/* Info */}
            <div className="text-sm text-muted-foreground">
              Showing{" "}
              {(currentPage - 1) * itemsPerPage + 1}
              {" - "}
              {Math.min(currentPage * itemsPerPage, filteredStaff.length)}
              {" of "}
              {filteredStaff.length} staff members
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={this.goToPreviousPage}
              >
                Previous
              </Button>

              <span className="text-sm font-medium">
                Page {currentPage} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => this.goToNextPage(totalPages)}
              >
                Next
              </Button>
            </div>
          </CardFooter>
        </Card>

        {/* Create Staff Dialog */}
        <CreateStaffDialog
          open={isCreateDialogOpen}
          onClose={this.closeCreateDialog}
          onSubmit={this.handleCreateSubmit}
          loading={loading}
        />

        {/* Edit Staff Dialog */}
        {currentStaff && (
          <EditStaffDialog
            open={isEditDialogOpen}
            onClose={this.closeEditDialog}
            onSubmit={(data) => this.handleUpdateSubmit(currentStaff._id, data)}
            staff={currentStaff}
            loading={loading}
          />
        )}

        {/* Staff Details Dialog */}
        {selectedStaff && (
          <StaffDetailsDialog
            staff={selectedStaff}
            onClose={() => this.setState({ selectedStaff: null })}
          />
        )}
      </div>
    );
  }
}

export default StaffManagement;

// DatePicker Component
interface DatePickerProps {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({ date, setDate, placeholder = "Pick a date", className }) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "dd-MM-yyyy") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

// Dialog Components
interface CreateStaffDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  loading: boolean;
}

interface CreateStaffDialogState {
  dob: Date | undefined;
  joiningDate: Date | undefined;
}

class CreateStaffDialog extends React.Component<CreateStaffDialogProps, CreateStaffDialogState> {
  private formRef: React.RefObject<HTMLFormElement | null>;

  constructor(props: CreateStaffDialogProps) {
    super(props);
    this.state = {
      dob: undefined,
      joiningDate: undefined
    };
    this.formRef = React.createRef<HTMLFormElement | null>();
    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleDobChange = this.handleDobChange.bind(this);
    this.handleJoiningDateChange = this.handleJoiningDateChange.bind(this);
  }

  handleDobChange(date: Date | undefined) {
    this.setState({ dob: date });
  }

  handleJoiningDateChange(date: Date | undefined) {
    this.setState({ joiningDate: date });
  }

  handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!this.formRef.current) return;

    const formData = new FormData(this.formRef.current);
    const data = Object.fromEntries(formData.entries());
    
    // Add formatted dates in DD-MM-YYYY format
    if (this.state.dob) {
      data.dob = convertDateToDBFormat(this.state.dob);
    }
    if (this.state.joiningDate) {
      data.joining_date = convertDateToDBFormat(this.state.joiningDate);
    }
    
    this.props.onSubmit(data);
  }

  render() {
    const { open, onClose, loading } = this.props;
    const { dob, joiningDate } = this.state;

    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Staff Member</DialogTitle>
            <DialogDescription>
              Fill in all required fields to add a new staff member.
            </DialogDescription>
          </DialogHeader>
          <form ref={this.formRef} onSubmit={this.handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="staff_id" className="text-sm font-medium">
                  Staff ID *
                </label>
                <Input
                  id="staff_id"
                  name="staff_id"
                  placeholder="Enter staff ID"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="alt_staffid" className="text-sm font-medium">
                  Alternative Staff ID *
                </label>
                <Input
                  id="alt_staffid"
                  name="alt_staffid"
                  placeholder="Enter alternative staff ID"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="salute" className="text-sm font-medium">
                  Salute *
                </label>
                <Select name="salute" defaultValue="Mr.">
                  <SelectTrigger>
                    <SelectValue placeholder="Select salute" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mr.">Mr.</SelectItem>
                    <SelectItem value="Mrs.">Mrs.</SelectItem>
                    <SelectItem value="Ms.">Ms.</SelectItem>
                    <SelectItem value="Dr.">Dr.</SelectItem>
                    <SelectItem value="Prof.">Prof.</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium">
                  Full Name *
                </label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="gender" className="text-sm font-medium">
                  Gender *
                </label>
                <Select name="gender" defaultValue="Male">
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="dob" className="text-sm font-medium">
                  Date of Birth *
                </label>
                <DatePicker
                  date={dob}
                  setDate={this.handleDobChange}
                  placeholder="Select date of birth"
                />
                <input type="hidden" name="dob" value={dob ? convertDateToDBFormat(dob) : ''} />
              </div>
              <div className="space-y-2">
                <label htmlFor="college_email" className="text-sm font-medium">
                  College Email *
                </label>
                <Input
                  id="college_email"
                  name="college_email"
                  type="email"
                  placeholder="name@college.edu"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="designation" className="text-sm font-medium">
                  Designation *
                </label>
                <Input
                  id="designation"
                  name="designation"
                  placeholder="e.g., Professor, Assistant"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="bio_id" className="text-sm font-medium">
                  BIO ID (Optional)
                </label>
                <Input
                  id="bio_id"
                  name="bio_id"
                  placeholder="Enter BIO ID"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="department_code" className="text-sm font-medium">
                  Department Code *
                </label>
                <Input
                  id="department_code"
                  name="department_code"
                  placeholder="e.g., CS101"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="department_name" className="text-sm font-medium">
                  Department Name *
                </label>
                <Input
                  id="department_name"
                  name="department_name"
                  placeholder="e.g., Computer Science"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="joining_date" className="text-sm font-medium">
                  Joining Date *
                </label>
                <DatePicker
                  date={joiningDate}
                  setDate={this.handleJoiningDateChange}
                  placeholder="Select joining date"
                />
                <input type="hidden" name="joining_date" value={joiningDate ? convertDateToDBFormat(joiningDate) : ''} />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? 'Creating...' : 'Create Staff'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
}

interface EditStaffDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  staff: Staff;
  loading: boolean;
}

interface EditStaffDialogState {
  dob: Date | undefined;
  joiningDate: Date | undefined;
}

class EditStaffDialog extends React.Component<EditStaffDialogProps, EditStaffDialogState> {
  private formRef: React.RefObject<HTMLFormElement | null>;

  constructor(props: EditStaffDialogProps) {
    super(props);
    this.state = {
      dob: props.staff?.dob ? convertDBDateToDate(props.staff.dob) : undefined,
      joiningDate: props.staff?.joining_date ? convertDBDateToDate(props.staff.joining_date) : undefined
    };
    this.formRef = React.createRef<HTMLFormElement | null>();
    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleDobChange = this.handleDobChange.bind(this);
    this.handleJoiningDateChange = this.handleJoiningDateChange.bind(this);
  }

  componentDidUpdate(prevProps: EditStaffDialogProps) {
    if (prevProps.staff !== this.props.staff && this.props.staff) {
      this.setState({
        dob: this.props.staff.dob ? convertDBDateToDate(this.props.staff.dob) : undefined,
        joiningDate: this.props.staff.joining_date ? convertDBDateToDate(this.props.staff.joining_date) : undefined
      });
    }
  }

  handleDobChange(date: Date | undefined) {
    this.setState({ dob: date });
  }

  handleJoiningDateChange(date: Date | undefined) {
    this.setState({ joiningDate: date });
  }

  handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!this.formRef.current) return;

    const formData = new FormData(this.formRef.current);
    const data = Object.fromEntries(formData.entries());
    
    // Add formatted dates in DD-MM-YYYY format
    if (this.state.dob) {
      data.dob = convertDateToDBFormat(this.state.dob);
    }
    if (this.state.joiningDate) {
      data.joining_date = convertDateToDBFormat(this.state.joiningDate);
    }
    
    this.props.onSubmit(data);
  }

  render() {
    const { open, onClose, staff, loading } = this.props;
    const { dob, joiningDate } = this.state;

    return (
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Staff Member</DialogTitle>
            <DialogDescription>
              Update the staff member information.
            </DialogDescription>
          </DialogHeader>
          <form ref={this.formRef} onSubmit={this.handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="edit_staff_id" className="text-sm font-medium">
                  Staff ID *
                </label>
                <Input
                  id="edit_staff_id"
                  name="staff_id"
                  placeholder="Enter staff ID"
                  defaultValue={staff.staff_id}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_alt_staffid" className="text-sm font-medium">
                  Alternative Staff ID *
                </label>
                <Input
                  id="edit_alt_staffid"
                  name="alt_staffid"
                  placeholder="Enter alternative staff ID"
                  defaultValue={staff.alt_staffid}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="edit_salute" className="text-sm font-medium">
                  Salute *
                </label>
                <Select name="salute" defaultValue={staff.salute}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select salute" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mr.">Mr.</SelectItem>
                    <SelectItem value="Mrs.">Mrs.</SelectItem>
                    <SelectItem value="Ms.">Ms.</SelectItem>
                    <SelectItem value="Dr.">Dr.</SelectItem>
                    <SelectItem value="Prof.">Prof.</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_name" className="text-sm font-medium">
                  Full Name *
                </label>
                <Input
                  id="edit_name"
                  name="name"
                  placeholder="Enter full name"
                  defaultValue={staff.name}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_gender" className="text-sm font-medium">
                  Gender *
                </label>
                <Select name="gender" defaultValue={staff.gender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="edit_dob" className="text-sm font-medium">
                  Date of Birth *
                </label>
                <DatePicker
                  date={dob}
                  setDate={this.handleDobChange}
                  placeholder="Select date of birth"
                />
                <input type="hidden" name="dob" value={dob ? convertDateToDBFormat(dob) : ''} />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_college_email" className="text-sm font-medium">
                  College Email *
                </label>
                <Input
                  id="edit_college_email"
                  name="college_email"
                  type="email"
                  placeholder="name@college.edu"
                  defaultValue={staff.college_email}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="edit_designation" className="text-sm font-medium">
                  Designation *
                </label>
                <Input
                  id="edit_designation"
                  name="designation"
                  placeholder="e.g., Professor, Assistant"
                  defaultValue={staff.designation}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_bio_id" className="text-sm font-medium">
                  BIO ID (Optional)
                </label>
                <Input
                  id="edit_bio_id"
                  name="bio_id"
                  placeholder="Enter BIO ID"
                  defaultValue={staff.bio_id?.toString() || ''}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label htmlFor="edit_department_code" className="text-sm font-medium">
                  Department Code *
                </label>
                <Input
                  id="edit_department_code"
                  name="department_code"
                  placeholder="e.g., CS101"
                  defaultValue={staff.department_code}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_department_name" className="text-sm font-medium">
                  Department Name *
                </label>
                <Input
                  id="edit_department_name"
                  name="department_name"
                  placeholder="e.g., Computer Science"
                  defaultValue={staff.department_name}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="edit_joining_date" className="text-sm font-medium">
                  Joining Date *
                </label>
                <DatePicker
                  date={joiningDate}
                  setDate={this.handleJoiningDateChange}
                  placeholder="Select joining date"
                />
                <input type="hidden" name="joining_date" value={joiningDate ? convertDateToDBFormat(joiningDate) : ''} />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? 'Updating...' : 'Update Staff'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    );
  }
}

interface StaffDetailsDialogProps {
  staff: Staff;
  onClose: () => void;
}

class StaffDetailsDialog extends React.Component<StaffDetailsDialogProps> {
  render() {
    const { staff, onClose } = this.props;

    return (
      <Dialog open={!!staff} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Staff Details</DialogTitle>
            <DialogDescription>
              Complete information for {staff.salute} {staff.name}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Personal Information
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Full Name:</span>
                    <span className="font-medium">
                      {staff.salute} {staff.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Gender:</span>
                    <span className="font-medium">{staff.gender}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Date of Birth:</span>
                    <span className="font-medium">
                      {formatDateForDisplay(staff.dob)}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Identification
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Staff ID:</span>
                    <span className="font-medium">{staff.staff_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Alternative Staff ID:</span>
                    <span className="font-medium">{staff.alt_staffid}</span>
                  </div>
                  {staff.bio_id && (
                    <div className="flex justify-between">
                      <span className="text-sm">BIO ID:</span>
                      <span className="font-medium">{staff.bio_id}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Employment Information
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Designation:</span>
                    <span className="font-medium">{staff.designation}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Department:</span>
                    <span className="font-medium">{staff.department_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Department Code:</span>
                    <span className="font-medium">{staff.department_code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Joining Date:</span>
                    <span className="font-medium">
                      {formatDateForDisplay(staff.joining_date)}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Contact Information
                </h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">College Email:</span>
                    <span className="font-medium">{staff.college_email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
}