import { setResponseStatus, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get request body
        const body = await readBody(event)
        const { name, type, note, isActive, notificants, constituentId } = body
        
        // Validate required fields
        if (!name) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Tribute name is required' 
            }
        }
        
        if (!constituentId) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Constituent ID is required' 
            }
        }
        
        // Check if constituent exists
        const constituent = await prisma.constituent.findUnique({
            where: { id: constituentId }
        })
        
        if (!constituent) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No constituent found with id: ${constituentId}` 
            }
        }
        
        // Create the tribute
        const tribute = await prisma.tribute.create({
            data: {
                name,
                type: type || null,
                note: note || null,
                isActive: isActive !== undefined ? isActive : true,
                notificants: notificants || null,
                constituentId
            },
            include: {
                constituent: true,
                donations: true,
                honors: {
                    include: {
                        constituent: true
                    }
                }
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            tribute,
            message: 'Tribute created successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error creating tribute: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

