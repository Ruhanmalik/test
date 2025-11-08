import { setResponseStatus, getQuery, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const interactionId = query.interactionId as string | undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (interactionId) {
            where.interactionId = interactionId
        }
        
        // Fetch buckets with relations
        const buckets = await prisma.bucket.findMany({
            where,
            include: {
                interaction: true
            },
            skip,
            take,
            orderBy: {
                name: 'asc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.bucket.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            buckets,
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
            error: 'Error fetching buckets: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

