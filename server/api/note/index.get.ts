import { setResponseStatus, getQuery, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const constituentId = query.constituentId as string | undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (constituentId) {
            where.constituentId = constituentId
        }
        
        // Fetch notes with relations
        const notes = await prisma.note.findMany({
            where,
            include: {
                constituent: true
            },
            skip,
            take,
            orderBy: {
                createdDate: 'desc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.note.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            notes,
            pagination: {
                total,
                skip,
                take,
                hasMore: skip + take < total
            }
        }
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error fetching notes: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

