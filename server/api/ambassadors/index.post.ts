import { setResponseStatus, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get request body
        const body = await readBody(event)
        const { name, interactionId } = body
        
        // Validate required fields
        if (!name) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Ambassador name is required' 
            }
        }
        
        if (!interactionId) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Interaction ID is required' 
            }
        }
        
        // Check if interaction exists
        const interaction = await prisma.interaction.findUnique({
            where: { id: interactionId }
        })
        
        if (!interaction) {
            setResponseStatus(event, 404)
            return { 
                success: false,
                error: `No interaction found with id: ${interactionId}` 
            }
        }
        
        // Create the ambassador
        const ambassador = await prisma.ambassadors.create({
            data: {
                name,
                interactionId
            },
            include: {
                interaction: true
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            ambassador,
            message: 'Ambassador created successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error creating ambassador: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

