import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const relationship = await prisma.relationship.findUnique({
                where: { id }
            });
            
            if (!relationship) {
                setResponseStatus(event, 404);
                return { error: 'No relationship found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return relationship;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No relationship id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching relationship: ' + error };
    }
});

