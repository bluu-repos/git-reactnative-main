import { View } from 'react-native';
import { measures } from '../PhStyles';
import { PhText } from '../typography';


const PhEmptyStateContainer = (props) => {
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: measures.xSpace, ...props.containerStyle }} >
            {
                !props.children ?
                    <PhText paragraph style={{ ...props.textStyle }} >{props.title || 'Nenhum item encontrado'}</PhText>
                    : props.children
            }
        </View>
    )
}
export default PhEmptyStateContainer
