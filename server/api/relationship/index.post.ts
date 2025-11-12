import { setResponseStatus, readBody, defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
    const prisma = event.context.prisma
    
    try {
        // Get request body
        const body = await readBody(event)
        const { accountNumber1, accountNumber2, role1, role2, relationshipRole, isActive, note, createdName, lastModifiedName } = body
        
        // Validate required fields
        if (!accountNumber1) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Account number 1 is required' 
            }
        }
        
        if (!accountNumber2) {
            setResponseStatus(event, 400)
            return { 
                success: false,
                error: 'Account number 2 is required' 
            }
        }
        
        // Create the relationship
        const relationship = await prisma.relationship.create({
            data: {
                accountNumber1,
                accountNumber2,
                role1: role1 || null,
                role2: role2 || null,
                relationshipRole: relationshipRole || null,
                isActive: isActive !== undefined ? isActive : true,
                note: note || null,
                createdName: createdName || null,
                lastModifiedName: lastModifiedName || null
            }
        })
        
        setResponseStatus(event, 201)
        return {
            success: true,
            relationship,
            message: 'Relationship created successfully'
        }
        
    } catch (error) {
        setResponseStatus(event, 500)
        return { 
            success: false,
            error: 'Error creating relationship: ' + (error instanceof Error ? error.message : String(error)) 
        }
    }
})

