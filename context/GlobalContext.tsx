import { GroupProvider } from './componentContext/groupContext';
import { HomeProvider } from './componentContext/homeContext';
import { MemberProvider } from './componentContext/memberContext';

export const GlobalProvider = ({ children }: { children: React.ReactNode }) => {
    return (
        <HomeProvider>
            <GroupProvider>
                <MemberProvider >
                    {children}
                </MemberProvider>
            </GroupProvider>
        </HomeProvider>

    );
};
