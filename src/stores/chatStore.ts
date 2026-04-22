import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Message, Conversation, ChatState } from "../types/chat";
import { chatService } from "../services/chatService";

const generateId = () => Math.random().toString(36).substring(2, 15);

interface ChatStore extends ChatState {
  currentConversation: Conversation | null;
  createConversation: () => void;
  deleteConversation: (id: string) => void;
  selectConversation: (id: string) => void;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      conversations: [],
      currentConversationId: null,
      messages: [],
      isLoading: false,
      currentConversation: null,

      createConversation: () => {
        const newConversation: Conversation = {
          id: generateId(),
          title: "新对话",
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((state) => ({
          conversations: [newConversation, ...state.conversations],
          currentConversationId: newConversation.id,
          messages: [],
          currentConversation: newConversation,
        }));
      },

      deleteConversation: (id: string) => {
        set((state) => {
          const conversations = state.conversations.filter((c) => c.id !== id);
          const currentConversationId =
            state.currentConversationId === id
              ? conversations[0]?.id || null
              : state.currentConversationId;
          const currentConversation =
            conversations.find((c) => c.id === currentConversationId) || null;
          return {
            conversations,
            currentConversationId,
            messages: currentConversation?.messages || [],
            currentConversation,
          };
        });
      },

      selectConversation: (id: string) => {
        const conversation = get().conversations.find((c) => c.id === id);
        if (conversation) {
          set({
            currentConversationId: id,
            messages: conversation.messages,
            currentConversation: conversation,
          });
        }
      },

      sendMessage: async (content: string) => {
        const { currentConversationId } = get();
        
        if (!currentConversationId) {
          get().createConversation();
        }

        const userMessage: Message = {
          id: generateId(),
          role: "user",
          content,
          timestamp: Date.now(),
        };

        set((state) => ({
          messages: [...state.messages, userMessage],
          isLoading: true,
        }));

        try {
          const response = await chatService.sendMessage(content, get().messages);
          
          const assistantMessage: Message = {
            id: generateId(),
            role: "assistant",
            content: response,
            timestamp: Date.now(),
          };

          set((state) => {
            const newMessages = [...state.messages, assistantMessage];
            const updatedConversations = state.conversations.map((c) =>
              c.id === state.currentConversationId
                ? {
                    ...c,
                    messages: newMessages,
                    title: c.messages.length === 0 ? content.slice(0, 30) : c.title,
                    updatedAt: Date.now(),
                  }
                : c
            );
            const currentConversation = updatedConversations.find(
              (c) => c.id === state.currentConversationId
            ) || null;
            
            return {
              messages: newMessages,
              conversations: updatedConversations,
              isLoading: false,
              currentConversation,
            };
          });
        } catch (error) {
          console.error("Failed to send message:", error);
          set({ isLoading: false });
        }
      },

      clearMessages: () => {
        set({ messages: [] });
      },
    }),
    {
      name: "chat-storage",
      partialize: (state) => ({
        conversations: state.conversations,
        currentConversationId: state.currentConversationId,
      }),
    }
  )
);
