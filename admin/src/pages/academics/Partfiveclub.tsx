/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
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
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Plus, Pencil, Trash2, Loader2,  } from 'lucide-react';
import type { AppDispatch, RootState } from '@/lib/store';
import { createClub, deleteClub, fetchClubs, setSelectedClub, updateClub } from '@/features/club/partVClubSlice';
import { ClubForm } from './ClubForm';
import { toast } from 'sonner';
import { useAppSelector } from '@/lib/hooks'; 
const Partfiveclub: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { clubs, loading, error, selectedClub } = useSelector(
        (state: RootState) => state.partVClubs
    );

    const { staff } = useAppSelector((state: RootState) => state.staff);

    const getstaff_name = (staffId: string) => {
        const staffMember = staff.find(staff =>
            staff.staff_id === staffId ||
            staff.alt_staffid === staffId
        );
        if (staffMember) {
            return `${staffMember.salute} ${staffMember.name}`.trim();
        }
 
        return null;
    }

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [clubToDelete, setClubToDelete] = useState<string | null>(null); 

    useEffect(() => {
        dispatch(fetchClubs());
    }, [dispatch]);

    useEffect(() => {
        if (error) {
            toast.error("Error");
        }
    }, [error]);

    const handleCreate = async (data: any) => {
        try {
            await dispatch(createClub(data)).unwrap();
            setIsCreateDialogOpen(false);
            toast.success("Club created successfully");
        } catch (err: any) {
            toast.error("Failed to create club" + err);
        }
    };

    const handleEdit = async (data: any) => {
        if (!selectedClub) return;

        try {
            await dispatch(updateClub({ id: selectedClub._id, data })).unwrap();
            setIsEditDialogOpen(false);
            dispatch(setSelectedClub(null));
            toast.success("Club updated successfully");
        } catch (err: any) {
            toast.error("Failed to update club" + err);
        }
    };

    const handleDelete = async () => {
        if (!clubToDelete) return;

        try {
            await dispatch(deleteClub(clubToDelete)).unwrap();
            setIsDeleteDialogOpen(false);
            setClubToDelete(null);
            toast.success("Club deleted successfully");
        } catch (err: any) {
            toast.error("Failed to delete club" + err);
        }
    };

    const handleEditClick = (club: any) => {
        dispatch(setSelectedClub(club));
        setIsEditDialogOpen(true);
    };

    const handleDeleteClick = (id: string) => {
        setClubToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    // Mobile card view for each club
    const MobileClubCard = ({ club }: { club: any }) => (
        <div className="bg-white rounded-lg border p-4 mb-3 shadow-sm">
            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="font-semibold text-base">{club.club_name}</h3>
                    <p className="text-sm text-gray-600">Code: {club.club_code}</p>
                </div>
                <div className="flex space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditClick(club)}
                        className="h-8 w-8 p-0"
                    >
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteClick(club._id)}
                        className="h-8 w-8 p-0"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            
            <div className="space-y-1 text-sm">
                <div className="flex flex-wrap">
                    <span className="text-gray-600 w-24">Incharges:</span>
                    <span className=" w-24 wrap-anywhere">
                        {club.incharges
                            .map((incharge: any) => getstaff_name(incharge.staff_id))
                            .filter(Boolean)
                            .join(", ") || "No incharge assigned"}
                    </span>
                </div>
                
                {club.createdAt && (
                    <div className="flex flex-wrap">
                        <span className="text-gray-600 w-24">Created:</span>
                        <span className="flex-1">{formatDate(club.createdAt)}</span>
                    </div>
                )}
            </div>
        </div>
    );

    return (
        <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
            <Card className="border-0 sm:border shadow-none sm:shadow">
                <CardHeader className="px-0 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-xl sm:text-2xl">Part V Clubs Management</CardTitle>
                        <CardDescription className="text-sm sm:text-base">
                            Manage all Part V clubs in the system
                        </CardDescription>
                    </div>

                    {/* Desktop Create Button */}
                    <div className="hidden sm:block">
                        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="w-full sm:w-auto">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add New Club
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Create New Club</DialogTitle>
                                    <DialogDescription>
                                        Fill in the details to create a new Part V club.
                                    </DialogDescription>
                                </DialogHeader>
                                <ClubForm onSubmit={handleCreate} isLoading={loading} />
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Mobile Create Button */}
                    <div className="sm:hidden w-full">
                        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                            <DialogTrigger asChild>
                                <Button className="w-full">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Add New Club
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Create New Club</DialogTitle>
                                    <DialogDescription>
                                        Fill in the details to create a new Part V club.
                                    </DialogDescription>
                                </DialogHeader>
                                <ClubForm onSubmit={handleCreate} isLoading={loading} />
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>

                <CardContent className="px-0 sm:px-6">
                    {loading && clubs.length === 0 ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : (
                        <>
                            {/* Desktop Table View - Hidden on mobile */}
                            <div className="hidden md:block rounded-md border overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="whitespace-nowrap">Club Code</TableHead>
                                            <TableHead className="whitespace-nowrap">Club Name</TableHead>
                                            <TableHead className="whitespace-nowrap">Incharges</TableHead>
                                            <TableHead className="whitespace-nowrap">Created At</TableHead>
                                            <TableHead className="text-right whitespace-nowrap">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {clubs.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-center h-24">
                                                    No clubs found. Create your first club.
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            clubs.map((club) => (
                                                <TableRow key={club._id}>
                                                    <TableCell className="font-medium whitespace-nowrap">
                                                        {club.club_code}
                                                    </TableCell>
                                                    <TableCell className="whitespace-nowrap">{club.club_name}</TableCell>
                                                    <TableCell className="whitespace-nowrap">
                                                        {club.incharges
                                                            .map((incharge: any) => getstaff_name(incharge.staff_id))
                                                            .filter(Boolean)
                                                            .join(", ") || "-"}
                                                    </TableCell>
                                                    <TableCell className="whitespace-nowrap">
                                                        {club.createdAt ? formatDate(club.createdAt) : '-'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end space-x-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleEditClick(club)}
                                                                className="h-8 w-8 p-0"
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() => handleDeleteClick(club._id)}
                                                                className="h-8 w-8 p-0"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Mobile Card View - Visible only on mobile */}
                            <div className="md:hidden">
                                {clubs.length === 0 ? (
                                    <div className="text-center h-24 flex items-center justify-center border rounded-md">
                                        <p className="text-gray-500">No clubs found. Create your first club.</p>
                                    </div>
                                ) : (
                                    clubs.map((club) => (
                                        <MobileClubCard key={club._id} club={club} />
                                    ))
                                )}
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-[425px] w-[95vw] sm:w-full max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Club</DialogTitle>
                        <DialogDescription>
                            Make changes to the club information.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedClub && (
                        <ClubForm
                            initialData={selectedClub}
                            onSubmit={handleEdit}
                            isLoading={loading}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent className="w-[95vw] max-w-[425px]">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-lg sm:text-xl">Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription className="text-sm sm:text-base">
                            The Club will be Permanently Deleted. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
                        <AlertDialogCancel onClick={() => setClubToDelete(null)} className="w-full sm:w-auto">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 w-full sm:w-auto"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default Partfiveclub;