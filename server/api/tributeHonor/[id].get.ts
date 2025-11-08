import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const tributeHonor = await prisma.tributeHonor.findUnique({
                where: { id },
                include: { 
                    tribute: true,
                    constituent: true
                } 
            });
            
            if (!tributeHonor) {
                setResponseStatus(event, 404);
                return { error: 'No tribute honor found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return tributeHonor;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No tribute honor id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching tribute honor: ' + error };
    }
});

