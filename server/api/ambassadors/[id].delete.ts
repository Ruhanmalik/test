import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if ambassador exists first
            const existingAmbassador = await prisma.ambassadors.findUnique({
                where: { id }
            });

            if (!existingAmbassador) {
                setResponseStatus(event, 404);
                return { error: 'No ambassador found with id: ' + id };
            }

            // Delete the ambassador
            await prisma.ambassadors.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Ambassador deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No ambassador id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting ambassador: ' + error };
    }
});

