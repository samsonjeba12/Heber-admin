import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2, Search } from 'lucide-react';
import type { PartVClub } from '@/features/club/partVClubSlice';
import { useAppSelector } from '@/lib/hooks';
import type { RootState } from '@/lib/store';

const inchargeSchema = z.object({
  staff_id: z.string().min(1, {
    message: "Staff ID is required.",
  }),
  position_number: z.string().min(1, {
    message: "Position number is required.",
  }),
  staff_name: z.string().optional(), // For display only
});

const formSchema = z.object({
  club_name: z.string().min(2, {
    message: "Club name must be at least 2 characters.",
  }),
  club_code: z.string().min(1, {
    message: "Club code must be at least 2 characters.",
  }),
  incharges: z.array(inchargeSchema).min(1, {
    message: "At least one incharge is required.",
  }),
});

interface ClubFormProps {
  initialData?: PartVClub | null;
  onSubmit: (data: z.infer<typeof formSchema>) => void;
  isLoading?: boolean;
}

interface StaffOption {
  staff_id: string;
  alt_staffid?: string;
  name: string;
  salute: string;
  displayName: string;
}

export const ClubForm: React.FC<ClubFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const { staff } = useAppSelector((state: RootState) => state.staff);
  const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStaffIds, setSelectedStaffIds] = useState<Set<string>>(new Set());

  // Initialize staff options
  useEffect(() => {
    if (staff.length > 0) {
      const options = staff
        .filter(employee => employee.employee_type === 'teaching')
        .map(staffMember => ({
          staff_id: staffMember.staff_id,
          alt_staffid: staffMember.alt_staffid,
          name: staffMember.name,
          salute: staffMember.salute,
          displayName: `${staffMember.salute ? staffMember.salute + ' ' : ''}${staffMember.name} (${staffMember.staff_id})`
        }));

      setStaffOptions(options);
    }
  }, [staff]);


  // Initialize selected staff IDs from initial data
  useEffect(() => {
    if (initialData?.incharges) {
      const ids = initialData.incharges
        .map(inch => inch.staff_id)
        .filter(id => id);
      setSelectedStaffIds(new Set(ids));
    }
  }, [initialData]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      club_name: '',
      club_code: '',
      incharges: [{ staff_id: '', position_number: '1', staff_name: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "incharges",
  });

  // Filter staff options based on search and exclude already selected staff
  const filteredStaffOptions = staffOptions.filter(option => {
    const matchesSearch = option.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      option.staff_id.toLowerCase().includes(searchTerm.toLowerCase());
    const notSelected = !selectedStaffIds.has(option.staff_id);
    return matchesSearch && notSelected;
  });

  const getStaffDisplayName = (staffId: string): string => {
    const staffMember = staff.find(s =>
      s.staff_id === staffId || s.alt_staffid === staffId
    );
    if (staffMember) {
      return `${staffMember.salute} ${staffMember.name}`.trim();
    }
    return staffId; // Fallback to staff ID if not found
  };

  const handleStaffSelection = (index: number, staffId: string) => {
    // Remove old selection
    const oldStaffId = form.getValues(`incharges.${index}.staff_id`);
    if (oldStaffId) {
      const newSelectedIds = new Set(selectedStaffIds);
      newSelectedIds.delete(oldStaffId);
      setSelectedStaffIds(newSelectedIds);
    }

    // Add new selection
    if (staffId) {
      const newSelectedIds = new Set(selectedStaffIds);
      newSelectedIds.add(staffId);
      setSelectedStaffIds(newSelectedIds);

      // Update form with staff name for display
      form.setValue(`incharges.${index}.staff_name`, getStaffDisplayName(staffId));
    }

    form.setValue(`incharges.${index}.staff_id`, staffId);
  };

  const handleSubmit = (data: z.infer<typeof formSchema>) => {
    // Remove staff_name from data before submitting
    const submitData = {
      ...data,
      incharges: data.incharges.map(({ ...rest }) => rest)
    };
    onSubmit(submitData);
  };

  const addIncharge = () => {
    const positionNumber = (fields.length + 1).toString();
    append({
      staff_id: '',
      position_number: positionNumber,
      staff_name: ''
    });
  };

  const removeIncharge = (index: number) => {
    // Remove staff ID from selected set
    const staffId = form.getValues(`incharges.${index}.staff_id`);
    if (staffId) {
      const newSelectedIds = new Set(selectedStaffIds);
      newSelectedIds.delete(staffId);
      setSelectedStaffIds(newSelectedIds);
    }

    remove(index);
  };

  // Update display names when staff data changes
  useEffect(() => {
    fields.forEach((_, index) => {
      const staffId = form.getValues(`incharges.${index}.staff_id`);
      if (staffId) {
        form.setValue(`incharges.${index}.staff_name`, getStaffDisplayName(staffId));
      }
    });
  }, [staff]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="club_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Club Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter club name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="club_code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Club Code</FormLabel>
              <FormControl>
                <Input placeholder="Enter club code" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <FormLabel>Incharges</FormLabel>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addIncharge}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Incharge
            </Button>
          </div>

          {fields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-12 gap-4 items-start p-4 border rounded-lg">
              <div className="col-span-10 space-y-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`incharges.${index}.position_number`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Position Number</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Position number"
                              {...field}
                              readOnly
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormItem>
                      <FormLabel>Staff {index + 1}</FormLabel>
                      <Select
                        value={form.getValues(`incharges.${index}.staff_id`)}
                        onValueChange={(value) => handleStaffSelection(index, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select staff member" />
                        </SelectTrigger>
                        <SelectContent>
                          <div className="p-2">
                            <div className="relative">
                              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="Search staff..."
                                className="pl-8"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                          </div>
                          {filteredStaffOptions.length > 0 ? (
                            filteredStaffOptions.map((staffOption) => (
                              <SelectItem
                                key={staffOption.staff_id}
                                value={staffOption.staff_id}
                              >
                                {staffOption.displayName}
                              </SelectItem>
                            ))
                          ) : (
                            <div className="p-2 text-center text-sm text-muted-foreground">
                              {searchTerm ? 'No staff found' : 'No staff available'}
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.incharges?.[index]?.staff_id && (
                        <p className="text-sm font-medium text-destructive">
                          {form.formState.errors.incharges[index]?.staff_id?.message}
                        </p>
                      )}
                    </FormItem>
                  </div>

                  {/* Display selected staff name */}
                  {form.watch(`incharges.${index}.staff_id`) && (
                    <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                      Selected: {form.watch(`incharges.${index}.staff_name`)}
                    </div>
                  )}
                </div>
              </div>

              <div className="col-span-2 flex justify-end pt-8">
                {index > 0 && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeIncharge(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))}

          {form.formState.errors.incharges && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.incharges.message}
            </p>
          )}
        </div>

        <Button type="submit" disabled={isLoading} className="w-full">
          {isLoading ? 'Processing...' : initialData ? 'Update Club' : 'Create Club'}
        </Button>
      </form>
    </Form>
  );
};