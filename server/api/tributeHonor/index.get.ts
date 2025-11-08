import { setResponseStatus, getQuery, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const tributeId = query.tributeId as string | undefined
        const constituentId = query.constituentId as string | undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (tributeId) {
            where.tributeId = tributeId
        }
        if (constituentId) {
            where.constituentId = constituentId
        }
        
        // Fetch tribute honors with relations
        const tributeHonors = await prisma.tributeHonor.findMany({
            where,
            include: {
                tribute: true,
                constituent: true
            },
            skip,
            take,
            orderBy: {
                id: 'asc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.tributeHonor.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            tributeHonors,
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
            error: 'Error fetching tribute honors: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

