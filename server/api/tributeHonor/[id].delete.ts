import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if tribute honor exists first
            const existingTributeHonor = await prisma.tributeHonor.findUnique({
                where: { id }
            });

            if (!existingTributeHonor) {
                setResponseStatus(event, 404);
                return { error: 'No tribute honor found with id: ' + id };
            }

            // Delete the tribute honor
            await prisma.tributeHonor.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Tribute honor deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No tribute honor id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting tribute honor: ' + error };
    }
});

