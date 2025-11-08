import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if tribute exists first
            const existingTribute = await prisma.tribute.findUnique({
                where: { id }
            });

            if (!existingTribute) {
                setResponseStatus(event, 404);
                return { error: 'No tribute found with id: ' + id };
            }

            // Delete the tribute
            await prisma.tribute.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Tribute deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No tribute id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting tribute: ' + error };
    }
});

