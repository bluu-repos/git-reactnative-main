import { createStackNavigator } from "@react-navigation/stack";
import { navOptions } from "../phTemplates/PhStyles";
import { PhSearchListScreen } from "../phTemplates/containers";
import AddHealthTestScreen from "../screens/AddHealthTest/AddHealthTestScreen";
import ChatRoomScreen from "../screens/ChatRoom/ChatRoomScreen";
import CreateAppointmentAvailabilityScreen from "../screens/CreateAppointmentAvailability/CreateAppointmentAvailabilityScreen";
import CreateAppointmentPillarScreen from "../screens/CreateAppointmentPillar/CreateAppointmentPillarScreen";
import CreateAppointmentReasonScreen from "../screens/CreateAppointmentReason/CreateAppointmentReasonScreen";
import CreateAppointmentSpecialistScreen from "../screens/CreateAppointmentSpecialist/CreateAppointmentSpecialistScreen";
import CreateChatReasonScreen from "../screens/CreateChatReason/CreateChatReasonScreen";
import CreateChatSubjectScreen from "../screens/CreateChatSubject/CreateChatSubjectScreen";
import FileViewerScreen from "../screens/FileViewerScreen/FileViewerScreen";
import LoginScreen from "../screens/Login/LoginScreen";
import MissionDetailScreen from "../screens/MissionDetail/MissionDetailScreen";
import MissionsFiltersScreen from "../screens/MissionsFilters/MissionsFiltersScreen";
import MyAccountScreen from "../screens/MyAccount/MyAccountScreen";
import NotificationPermissionScreen from "../screens/NotificationPermission/NotificationPermissionScreen";
import NotificationsScreen from "../screens/Notifications/NotificationsScreen";
import NotificationsSettingsScreen from "../screens/NotificationsSettings/NotificationsSettingsScreen";
import PasswordRecoveryScreen from "../screens/PasswordRecovery/PasswordRecoveryScreen";
import PasswordUpdateScreen from "../screens/PasswordUpdate/PasswordUpdateScreen";
import PetHealthScreen from "../screens/PetHealth/PetHealthScreen";
import QuizScreen from "../screens/Quiz/QuizScreen";
import QuizQuestionsScreen from "../screens/QuizQuestions/QuizQuestionsScreen";
import QuizSuccessScreen from "../screens/QuizSuccess/QuizSuccessScreen";
import RegisterConfirmPasswordScreen from "../screens/RegisterConfirmPassword/RegisterConfirmPasswordScreen";
import RegisterEmailScreen from "../screens/RegisterEmail/RegisterEmailScreen";
import RegisterMyPetScreen from "../screens/RegisterMyPet/RegisterMyPetScreen";
import RegisterNameScreen from "../screens/RegisterName/RegisterNameScreen";
import RegisterPasswordScreen from "../screens/RegisterPassword/RegisterPasswordScreen";
import RegisterPetBirthdayScreen from "../screens/RegisterPetBirthday/RegisterPetBirthday";
import RegisterPetBreedScreen from "../screens/RegisterPetBreed/RegisterPetBreedScreen";
import RegisterPetCastrationScreen from "../screens/RegisterPetCastration/RegisterPetCastrationScreen";
import RegisterPetDescriptionScreen from "../screens/RegisterPetDescription/RegisterPetDescriptionScreen";
import RegisterPetFurScreen from "../screens/RegisterPetFur/RegisterPetFurScreen";
import RegisterPetGenderScreen from "../screens/RegisterPetGender/RegisterPetGenderScreen";
import RegisterPetNameScreen from "../screens/RegisterPetName/RegisterPetNameScreen";
import RegisterPetOwnerSinceScreen from "../screens/RegisterPetOwnerSince/RegisterPetOwnerSinceScreen";
import RegisterPetPedigreeScreen from "../screens/RegisterPetPedigree/RegisterPetPedigreeScreen";
import RegisterPetPictureScreen from "../screens/RegisterPetPicture/RegisterPetPictureScreen";
import RegisterPetSizeScreen from "../screens/RegisterPetSize/RegisterPetSizeScreen";
import RegisterPetSuccessScreen from "../screens/RegisterPetSuccess/RegisterPetSuccessScreen";
import RegisterPetWeightScreen from "../screens/RegisterPetWeight/RegisterPetWeightScreen";
import RegisterPhoneScreen from "../screens/RegisterPhone/RegisterPhoneScreen";
import RegisterSubscriptionScreen from "../screens/RegisterSubscription/RegisterSubscriptionScreen";
import RegisterTermsScreen from "../screens/RegisterTerms/RegisterTermsScreen";
import SaveHealthTestScreen from "../screens/SaveHealthTest/SaveHealthTestScreen";
import SpecialistProfileScreen from "../screens/SpecialistProfile/SpecialistProfileScreen";
import SubscriptionSuccessScreen from "../screens/SubscriptionSuccess/SubscriptionSuccessScreen";
import TermsScreen from "../screens/Terms/TermsScreen";
import ValidateCodeScreen from "../screens/ValidateCode/ValidateCodeScreen";
import InvitationTosScreen from "../screens/InvitationTos/InvitationTosScreen";
import RegisterPixScreen from "../screens/RegisterPix/RegisterPixScreen";
import WebviewScreen from "../screens/Webview/WebviewScreen";
import AppointmentRoomScreen from "../screens/AppointmentRoom/AppointmentRoomScreen";
import EmailConfirmationScreen from "../screens/EmailConfirmation/EmailConfirmationScreen";
import RegisterPetTypeScreen from "../screens/RegisterPetType/RegisterPetTypeScreen";

const Stack = createStackNavigator();

export default function LooseScreensStack() {
  return (
    <Stack.Navigator screenOptions={{ ...navOptions }}>
      {/* LoginFlow */}
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen
        name="PasswordRecovery"
        component={PasswordRecoveryScreen}
      />

      {/* RegisterUserFlow */}
      <Stack.Screen name="RegisterName" component={RegisterNameScreen} />
      <Stack.Screen name="RegisterEmail" component={RegisterEmailScreen} />
      <Stack.Screen name="RegisterPhone" component={RegisterPhoneScreen} />
      <Stack.Screen
        name="RegisterPassword"
        component={RegisterPasswordScreen}
      />
      <Stack.Screen
        name="RegisterConfirmPassword"
        component={RegisterConfirmPasswordScreen}
      />
      <Stack.Screen name="RegisterTerms" component={RegisterTermsScreen} />
      <Stack.Screen
        name="NotificationPermission"
        component={NotificationPermissionScreen}
      />
      <Stack.Screen
        name="SubscriptionSuccess"
        component={SubscriptionSuccessScreen}
      />
      <Stack.Screen
        name="RegisterSubscription"
        component={RegisterSubscriptionScreen}
      />

      {/* RegisterMyPetFlow */}
      <Stack.Screen name="RegisterMyPet" component={RegisterMyPetScreen} />
      <Stack.Screen
        name="RegisterPetPicture"
        component={RegisterPetPictureScreen}
      />
      <Stack.Screen name="RegisterPetType" component={RegisterPetTypeScreen} />
      <Stack.Screen name="RegisterPetName" component={RegisterPetNameScreen} />
      <Stack.Screen
        name="RegisterPetBirthday"
        component={RegisterPetBirthdayScreen}
      />
      <Stack.Screen
        name="RegisterPetBreed"
        component={RegisterPetBreedScreen}
      />
      <Stack.Screen name="RegisterPetSize" component={RegisterPetSizeScreen} />
      <Stack.Screen
        name="RegisterPetWeight"
        component={RegisterPetWeightScreen}
      />
      <Stack.Screen
        name="RegisterPetGender"
        component={RegisterPetGenderScreen}
      />
      <Stack.Screen name="RegisterPetFur" component={RegisterPetFurScreen} />
      <Stack.Screen
        name="RegisterPetDescription"
        component={RegisterPetDescriptionScreen}
      />
      <Stack.Screen
        name="RegisterPetCastration"
        component={RegisterPetCastrationScreen}
      />
      <Stack.Screen
        name="RegisterPetPedigree"
        component={RegisterPetPedigreeScreen}
      />
      <Stack.Screen
        name="RegisterPetOwnerSince"
        component={RegisterPetOwnerSinceScreen}
      />
      <Stack.Screen
        name="RegisterPetSuccess"
        component={RegisterPetSuccessScreen}
      />

      {/* QuizFlow */}
      <Stack.Screen name="Quiz" component={QuizScreen} />
      <Stack.Screen name="QuizQuestions" component={QuizQuestionsScreen} />
      <Stack.Screen name="QuizSuccess" component={QuizSuccessScreen} />

      {/* TabsFlow */}
      {/* HOME */}
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen
        name="NotificationsSettings"
        component={NotificationsSettingsScreen}
      />

      {/* MORE */}
      <Stack.Screen name="MyAccount" component={MyAccountScreen} />
      <Stack.Screen name="PasswordUpdate" component={PasswordUpdateScreen} />
      <Stack.Screen name="ValidateCode" component={ValidateCodeScreen} />
      <Stack.Screen name="InvitationTos" component={InvitationTosScreen} />
      <Stack.Screen name="RegisterPix" component={RegisterPixScreen} />

      {/* MISSIONS */}
      <Stack.Screen name="MissionDetail" component={MissionDetailScreen} />
      <Stack.Screen name="MissionsFilters" component={MissionsFiltersScreen} />

      {/* MY PET */}
      <Stack.Screen name="PetHealth" component={PetHealthScreen} />
      <Stack.Screen name="FileViewer" component={FileViewerScreen} />
      <Stack.Screen name="AddHealthTest" component={AddHealthTestScreen} />
      <Stack.Screen name="SaveHealthTest" component={SaveHealthTestScreen} />

      {/* ATTENDANCE */}
      <Stack.Screen
        name="CreateChatSubject"
        component={CreateChatSubjectScreen}
      />
      <Stack.Screen
        name="CreateChatReason"
        component={CreateChatReasonScreen}
      />
      <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
      <Stack.Screen
        name="SpecialistProfile"
        component={SpecialistProfileScreen}
      />
      <Stack.Screen
        name="CreateAppointmentPillar"
        component={CreateAppointmentPillarScreen}
      />
      <Stack.Screen
        name="CreateAppointmentReason"
        component={CreateAppointmentReasonScreen}
      />
      <Stack.Screen
        name="CreateAppointmentSpecialist"
        component={CreateAppointmentSpecialistScreen}
      />
      <Stack.Screen
        name="CreateAppointmentAvailability"
        component={CreateAppointmentAvailabilityScreen}
      />
      <Stack.Screen name="AppointmentRoom" component={AppointmentRoomScreen} />

      {/* Others */}
      <Stack.Screen name="SearchList" component={PhSearchListScreen} />
      <Stack.Screen name="Terms" component={TermsScreen} />
      <Stack.Screen name="Webview" component={WebviewScreen} />
      <Stack.Screen
        name="EmailConfirmation"
        component={EmailConfirmationScreen}
      />
    </Stack.Navigator>
  );
}
