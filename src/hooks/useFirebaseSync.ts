import { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocFromServer,
  writeBatch,
  getDocs,
  limit,
  query
} from 'firebase/firestore';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInAnonymously, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { User, Chat, Message, Task, TeamGroup, CallHistory } from '../types';
import { 
  MOCK_USERS, MOCK_CHATS, MOCK_MESSAGES, MOCK_CALLS, MOCK_TASKS, MOCK_TEAMS 
} from '../data';

export function useFirebaseSync() {
  const [users, setUsers] = useState<User[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [teams, setTeams] = useState<TeamGroup[]>([]);
  const [callHistory, setCallHistory] = useState<CallHistory[]>([]);

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbReady, setDbReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Critical Connection Validation
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        setDbReady(true);
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
          setErrorMsg("Client offline: Hubungkan ke internet untuk database realtime.");
        } else {
          // If it's a permission/not-found error, the DB is still reachable
          setDbReady(true);
        }
      }
    }
    testConnection();
  }, []);

  // 2. Auth State Management with Silent Anonymous Sign-In Fallback
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setFirebaseUser(user);
        setLoading(false);
      } else {
        // Try silent anonymous authentication so request.auth != null rules succeed
        try {
          const cred = await signInAnonymously(auth);
          setFirebaseUser(cred.user);
          setLoading(false);
        } catch (err) {
          console.error("Anonymous authentication failed:", err);
          setLoading(false);
        }
      }
    });
    return unsubscribe;
  }, []);

  // 3. Seeding Database on First Launch
  useEffect(() => {
    if (!firebaseUser || !dbReady) return;

    async function checkAndSeed() {
      try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, limit(1));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
          console.log("Firestore empty. Seeding mock data...");
          const batch = writeBatch(db);
          
          MOCK_USERS.forEach(u => {
            batch.set(doc(db, 'users', u.id), u);
          });
          MOCK_CHATS.forEach(c => {
            batch.set(doc(db, 'chats', c.id), c);
          });
          MOCK_MESSAGES.forEach(m => {
            batch.set(doc(db, 'messages', m.id), m);
          });
          MOCK_TASKS.forEach(t => {
            batch.set(doc(db, 'tasks', t.id), t);
          });
          MOCK_TEAMS.forEach(tm => {
            batch.set(doc(db, 'teams', tm.id), tm);
          });
          MOCK_CALLS.forEach(cl => {
            batch.set(doc(db, 'calls', cl.id), cl);
          });

          await batch.commit();
          console.log("Database successfully seeded.");
        }
      } catch (err) {
        console.error("Error checking or seeding database:", err);
      }
    }
    checkAndSeed();
  }, [firebaseUser, dbReady]);

  // 4. Real-time Synchronization (onSnapshot Listeners)
  useEffect(() => {
    if (!firebaseUser || !dbReady) return;

    // Listen to Users
    const unsubUsers = onSnapshot(collection(db, 'users'), 
      (snapshot) => {
        const list: User[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as User);
        });
        setUsers(list.length > 0 ? list : MOCK_USERS);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'users');
      }
    );

    // Listen to Chats
    const unsubChats = onSnapshot(collection(db, 'chats'), 
      (snapshot) => {
        const list: Chat[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Chat);
        });
        setChats(list.length > 0 ? list : MOCK_CHATS);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'chats');
      }
    );

    // Listen to Messages
    const unsubMessages = onSnapshot(collection(db, 'messages'), 
      (snapshot) => {
        const list: Message[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Message);
        });
        // Sort by timestamp
        list.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setMessages(list.length > 0 ? list : MOCK_MESSAGES);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'messages');
      }
    );

    // Listen to Tasks
    const unsubTasks = onSnapshot(collection(db, 'tasks'), 
      (snapshot) => {
        const list: Task[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as Task);
        });
        setTasks(list.length > 0 ? list : MOCK_TASKS);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'tasks');
      }
    );

    // Listen to Teams
    const unsubTeams = onSnapshot(collection(db, 'teams'), 
      (snapshot) => {
        const list: TeamGroup[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as TeamGroup);
        });
        setTeams(list.length > 0 ? list : MOCK_TEAMS);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'teams');
      }
    );

    // Listen to Calls
    const unsubCalls = onSnapshot(collection(db, 'calls'), 
      (snapshot) => {
        const list: CallHistory[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as CallHistory);
        });
        // Sort calls descending
        list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setCallHistory(list.length > 0 ? list : MOCK_CALLS);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'calls');
      }
    );

    return () => {
      unsubUsers();
      unsubChats();
      unsubMessages();
      unsubTasks();
      unsubTeams();
      unsubCalls();
    };
  }, [firebaseUser, dbReady]);

  // 5. Explicit Google Authentication Trigger
  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      setFirebaseUser(result.user);
      return result.user;
    } catch (err) {
      console.error("Google Sign-In Error:", err);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await auth.signOut();
      setFirebaseUser(null);
    } catch (err) {
      console.error("Sign-Out Error:", err);
    }
  };

  // 6. Real-time Firebase Write/Delete CRUD Helpers (All wrapped with error handling)
  const saveUser = async (user: User) => {
    const path = `users/${user.id}`;
    try {
      await setDoc(doc(db, 'users', user.id), user);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const saveChat = async (chat: Chat) => {
    const path = `chats/${chat.id}`;
    try {
      await setDoc(doc(db, 'chats', chat.id), chat);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const saveMessage = async (msg: Message) => {
    const path = `messages/${msg.id}`;
    try {
      await setDoc(doc(db, 'messages', msg.id), msg);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteMessageFromDb = async (msgId: string) => {
    const path = `messages/${msgId}`;
    try {
      await deleteDoc(doc(db, 'messages', msgId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveTask = async (task: Task) => {
    const path = `tasks/${task.id}`;
    try {
      await setDoc(doc(db, 'tasks', task.id), task);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const deleteTaskFromDb = async (taskId: string) => {
    const path = `tasks/${taskId}`;
    try {
      await deleteDoc(doc(db, 'tasks', taskId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const saveTeam = async (team: TeamGroup) => {
    const path = `teams/${team.id}`;
    try {
      await setDoc(doc(db, 'teams', team.id), team);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const saveCall = async (call: CallHistory) => {
    const path = `calls/${call.id}`;
    try {
      await setDoc(doc(db, 'calls', call.id), call);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  return {
    users,
    chats,
    messages,
    tasks,
    teams,
    callHistory,
    firebaseUser,
    dbReady,
    loading,
    errorMsg,
    loginWithGoogle,
    logout,
    saveUser,
    saveChat,
    saveMessage,
    deleteMessageFromDb,
    saveTask,
    deleteTaskFromDb,
    saveTeam,
    saveCall
  };
}
