import { setResponseStatus, getRouterParam, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    const id = getRouterParam(event, 'id')

    try {
        if (id) {
            const note = await prisma.note.findUnique({
                where: { id },
                include: { 
                    constituent: true
                } 
            });
            
            if (!note) {
                setResponseStatus(event, 404);
                return { error: 'No note found with id: ' + id };
            }

            setResponseStatus(event, 200);
            return note;
        } else {
            setResponseStatus(event, 400);
            return { error: 'No note id provided' };
        }
    } catch (error) {
        setResponseStatus(event, 500);
        return { error: 'Error fetching note: ' + error };
    }
});

