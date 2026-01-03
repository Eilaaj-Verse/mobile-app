import { StyleSheet, Text, View, ActivityIndicator, Modal } from 'react-native'
import React from 'react'

const Loader = () => {
    return (
        <Modal transparent={true} animationType="fade" visible={true} statusBarTranslucent>
            <View className='flex-1 justify-center items-center bg-[#020617]/80'>
                <ActivityIndicator size={"large"} color={"#1FDCC7"} />
            </View>
        </Modal>
    )
}

export default Loader
