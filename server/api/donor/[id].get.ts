import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const donor = await prisma.donor.findUnique({
                where: { id },
                include: { Organization: true, Constituent: true } 
            });
            
            if (!donor) {
                setResponseStatus(event, 404);
                return { error: 'No donor found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return donor;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No donor id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching donor: ' + error };
    }
});