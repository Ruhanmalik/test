import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const ambassador = await prisma.ambassadors.findUnique({
                where: { id },
                include: { 
                    interaction: true
                } 
            });
            
            if (!ambassador) {
                setResponseStatus(event, 404);
                return { error: 'No ambassador found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return ambassador;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No ambassador id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching ambassador: ' + error };
    }
});

