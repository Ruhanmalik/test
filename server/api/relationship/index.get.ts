import { setResponseStatus, getQuery, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get query parameters
        const query = getQuery(event)
        const accountNumber1 = query.accountNumber1 as string | undefined
        const accountNumber2 = query.accountNumber2 as string | undefined
        const isActive = query.isActive !== undefined ? query.isActive === 'true' : undefined
        const skip = query.skip ? parseInt(query.skip as string) : 0
        const take = query.take ? parseInt(query.take as string) : 50
        
        // Build where clause
        const where: any = {}
        if (accountNumber1) {
            where.accountNumber1 = accountNumber1
        }
        if (accountNumber2) {
            where.accountNumber2 = accountNumber2
        }
        if (isActive !== undefined) {
            where.isActive = isActive
        }
        
        // Fetch relationships
        const relationships = await prisma.relationship.findMany({
            where,
            skip,
            take,
            orderBy: {
                createdDate: 'desc'
            }
        })
        
        // Get total count for pagination
        const total = await prisma.relationship.count({ where })
        
        setResponseStatus(event, 200)
        return {
            success: true,
            relationships,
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
            error: 'Error fetching relationships: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

