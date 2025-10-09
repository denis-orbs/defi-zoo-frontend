'use client'

import React from 'react'

import Modal, { ModalBody } from './index'

interface Tutorial2ModalProps {
  isOpen: boolean
  closeModal: () => void
}

export default function Tutorial2Modal({ isOpen, closeModal }: Tutorial2ModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      closeModal={closeModal}
      title='Tutorial 2'
      zIndex={60}
      width={500}
      isIntl={false}
      background={undefined}
    >
      <ModalBody className=''>
        <div className='flex flex-col gap-4'>
          <h2 className='text-lg font-semibold text-neutral-50'>Welcome to Tutorial 2</h2>
          <p className='text-sm text-neutral-300'>
            This is the subtitle for tutorial 2. Here you'll learn advanced features of our platform.
          </p>
          <p className='text-sm text-neutral-400'>
            This is the description section where we provide detailed information about what users will learn in this
            advanced tutorial.
          </p>
        </div>
      </ModalBody>
    </Modal>
  )
}
