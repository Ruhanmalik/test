import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            // Check if relationship exists first
            const existingRelationship = await prisma.relationship.findUnique({
                where: { id }
            });

            if (!existingRelationship) {
                setResponseStatus(event, 404);
                return { error: 'No relationship found with id: ' + id };
            }

            // Delete the relationship
            await prisma.relationship.delete({
                where: { id }
            });

            setResponseStatus(event, 200);
            return { 
                success: true,
                message: 'Relationship deleted successfully',
                deletedId: id 
            };
        } else {
            setResponseStatus(event, 400);
            return { error: 'No relationship id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error deleting relationship: ' + error };
    }
});

