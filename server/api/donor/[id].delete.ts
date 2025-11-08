import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'


export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if donor exists first
            const existingDonor = await prisma.donor.findUnique({
                where: { id }
            });

            if (!existingDonor) {
                setResponseStatus(event, 404);
                return { error: 'No donor found with id: ' + id };
            }

            // Delete the donor
            await prisma.donor.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Donor deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No donor id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting donor: ' + error };
    }
});