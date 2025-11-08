import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const tribute = await prisma.tribute.findUnique({
                where: { id },
                include: { 
                    constituent: true,
                    donations: true,
                    honors: {
                        include: {
                            constituent: true
                        }
                    }
                } 
            });
            
            if (!tribute) {
                setResponseStatus(event, 404);
                return { error: 'No tribute found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return tribute;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No tribute id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching tribute: ' + error };
    }
});

