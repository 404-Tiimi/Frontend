// Shape of an inquiry (questionnaire) as returned by the backend
export type InquiryData = {

    id: number
    title: string
    description: string
    author: string
    createDate: string
    // Last date to respond, as an ISO date string
    deadlineDate: string
    questions: {
        id: number
        // The question text
        quest: string
        // TEXT = free-text answer, RADIO = multiple choice (pick one)
        type: 'TEXT' | 'RADIO'
        // Answer choices; only used when type is 'RADIO'
        options: string[]
    }[]


}
